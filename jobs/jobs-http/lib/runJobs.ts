import {
  createLogger,
  defaultErrorReporter,
  generateRequestId,
  getServiceName,
  makeSubsystemReporters,
  onShutdown,
  reportWarning,
  safContextStorage,
  safReportersStorage,
  type SafContext,
  type SafReporters,
} from "@saflib/node";
import { createInternalCaller, readDeferredChangeEvent } from "@saflib/express";
import { claimNextJob, countByStatusJob, deleteExpiredTerminalJob, heartbeatJob, jobsDb, listRunningJobsJob, recordAttemptResultJob, recoverStalledJob } from "@saflib/jobs-db";
import type { JobAuthority, JobRequest } from "@saflib/jobs-db";
import {
  CLAIM_POLL_INTERVAL_MS,
  DEFAULT_TIMEOUT_MS,
  GLOBAL_CONCURRENCY,
  HEARTBEAT_INTERVAL_MS,
  RETENTION_MS,
  RETENTION_SWEEP_INTERVAL_MS,
  STALL_GRACE_MS,
  STALL_RECOVERY_INTERVAL_MS,
} from "./constants.ts";
import {
  buildOperationMap,
  isCronTriggerKey,
  validateJobsStartup,
} from "./operations.ts";
import type { JobsServiceOptions, OperationMap, RunJobsOptions } from "./types.ts";
import {
  classifyDelivery,
  computeBackoffMs,
} from "./classify.ts";
import {
  setJobsQueueDepth,
  startJobsDeliveryTimer,
} from "./metrics.ts";

export interface JobsRuntimeHandle {
  /** Stop polling, wait for in-flight work, close the internal caller. */
  stop: () => Promise<void>;
  /** Immediate claim pass — enqueue handler fast path. */
  wake: () => void;
}

/** Module-level wake hook for the in-process enqueue → runtime signal. */
let activeWake: (() => void) | undefined;

/**
 * Signal the running jobs runtime to claim immediately (no-op if none running).
 * Enqueue handlers call this after a successful create.
 */
export function signalJobsWake(): void {
  activeWake?.();
}

function resolvePath(
  pathTemplate: string,
  path_params: Record<string, unknown> | undefined,
): string {
  if (!path_params) {
    return pathTemplate;
  }
  return pathTemplate.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    const value = path_params[name];
    if (value == null) {
      throw new Error(`Missing path param "${name}" for ${pathTemplate}`);
    }
    return encodeURIComponent(String(value));
  });
}

function queryToStrings(
  query: JobRequest["query"],
): Record<string, string> | undefined {
  if (!query) {
    return undefined;
  }
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(query)) {
    if (value == null) {
      continue;
    }
    out[key] = String(value);
  }
  return out;
}

/** MFA snapshot from the enqueue-hop assertion stored on the job authority. */
function mfaCompletedFromAuthority(authority: JobAuthority): boolean {
  try {
    const raw = Buffer.from(authority.assertion.payload, "base64url").toString(
      "utf8",
    );
    const parsed = JSON.parse(raw) as { mfaCompleted?: unknown };
    return parsed.mfaCompleted === true;
  } catch {
    return false;
  }
}

function timeoutForOperation(
  operation_id: string,
  options: JobsServiceOptions,
): number {
  return (
    options.operationConfig?.[operation_id]?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  );
}

function isJobStalled(
  job: {
    operation_id: string;
    heartbeat_at: Date | null;
  },
  now: Date,
  options: JobsServiceOptions,
): boolean {
  if (!job.heartbeat_at) {
    return false;
  }
  const timeoutMs = timeoutForOperation(job.operation_id, options);
  const cutoff = now.getTime() - (timeoutMs + STALL_GRACE_MS);
  return job.heartbeat_at.getTime() < cutoff;
}

/**
 * Start the jobs claim loop, delivery workers, and periodic sweeps.
 * Validates the trigger map / operation config against `apiSpec` at startup.
 */
export async function runJobs(
  options: RunJobsOptions,
): Promise<JobsRuntimeHandle> {
  const { log, logError } = makeSubsystemReporters("init", "runJobs");
  log.info("Starting jobs service...");

  const operations = buildOperationMap(options.apiSpec);
  validateJobsStartup({
    triggerMap: options.triggerMap,
    operationConfig: options.operationConfig,
    operations,
  });

  const dbKey = options.dbKey ?? jobsDb.connect(options.dbOptions);
  const caller = createInternalCaller({ socketPath: options.targetSocketPath });

  let stopped = false;
  let claimScheduled = false;
  let inFlight = 0;
  const inFlightWaiters: Array<() => void> = [];

  const notifyIdle = () => {
    if (inFlight === 0) {
      for (const resolve of inFlightWaiters.splice(0)) {
        resolve();
      }
    }
  };

  const waitForIdle = () =>
    inFlight === 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          inFlightWaiters.push(resolve);
        });

  const scheduleClaimPass = () => {
    if (stopped || claimScheduled) {
      return;
    }
    claimScheduled = true;
    queueMicrotask(() => {
      claimScheduled = false;
      void claimPass();
    });
  };

  const wake = () => {
    if (!stopped) {
      scheduleClaimPass();
    }
  };
  activeWake = wake;

  async function recoverStalled(now: Date): Promise<void> {
    const { result: running, error: listError } =
      await listRunningJobsJob(dbKey);
    if (listError) {
      logError(listError);
      return;
    }

    const stalledIds = (running ?? [])
      .filter((job) => isJobStalled(job, now, options))
      .map((job) => job.id);

    if (stalledIds.length === 0) {
      return;
    }

    const { error } = await recoverStalledJob(dbKey, {
      ids: stalledIds,
      now,
    });
    if (error) {
      logError(error);
    }
  }

  async function retentionSweep(now: Date): Promise<void> {
    const cutoff = new Date(now.getTime() - RETENTION_MS);
    const { error } = await deleteExpiredTerminalJob(dbKey, {
      cutoff,
    });
    if (error) {
      logError(error);
    }
  }

  async function sampleQueueDepth(): Promise<void> {
    const { result, error } = await countByStatusJob(dbKey);
    if (error) {
      logError(error);
      return;
    }
    if (result) {
      setJobsQueueDepth(result);
    }
  }

  async function deliverOne(
    job: NonNullable<
      Awaited<ReturnType<typeof claimNextJob>>["result"]
    >,
    ops: OperationMap,
  ): Promise<void> {
    const requestId = generateRequestId();
    const context: SafContext = {
      requestId,
      serviceName: getServiceName(),
      subsystemName: "jobs",
      operationName: job.operation_id,
      originalRequestId: job.original_request_id,
    };
    const reporters: SafReporters = {
      log: createLogger(context),
      logError: defaultErrorReporter,
    };

    await safContextStorage.run(context, async () => {
      await safReportersStorage.run(reporters, async () => {
        const endTimer = startJobsDeliveryTimer(
          job.operation_id,
          isCronTriggerKey(job.enqueued_by_operation_id),
        );
        const resolved = ops.get(job.operation_id);
        const now = () => new Date();

        if (!resolved) {
          const { error } = await recordAttemptResultJob(dbKey, {
            id: job.id,
            now: now(),
            outcome: "dead",
            result: {
              terminal_reason: "permanent-status",
              error_body: `Unknown operation_id "${job.operation_id}"`,
            },
          });
          if (error) {
            logError(error);
          }
          reportWarning(`job went dead: unknown operation ${job.operation_id}`, {
            fingerprint: `jobs.dead:${job.operation_id}`,
            extra: { jobId: job.id, terminalReason: "permanent-status" },
          });
          endTimer("dead");
          return;
        }

        const timeoutMs = timeoutForOperation(job.operation_id, options);
        const controller = new AbortController();
        const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

        const heartbeatHandle = setInterval(() => {
          void heartbeatJob(dbKey, {
            id: job.id,
            now: now(),
          }).then(({ error }) => {
            if (error) {
              logError(error);
            }
          });
        }, HEARTBEAT_INTERVAL_MS);

        let timedOut = false;
        let networkError = false;
        let response: Response | undefined;
        let error_body: string | undefined;

        try {
          const path = resolvePath(
            resolved.pathTemplate,
            job.request.path_params,
          );
          const method = resolved.method.toLowerCase();
          const body =
            job.request.body !== undefined
              ? job.request.body
              : method === "post" || method === "put" || method === "patch"
                ? {}
                : undefined;
          response = await caller({
            operationId: job.operation_id,
            method: resolved.method,
            path,
            body,
            query: queryToStrings(job.request.query),
            asUser: {
              userId: job.user_id,
              mfaCompleted: mfaCompletedFromAuthority(job.authority),
            },
            requestId,
            claims: {
              jobId: job.id,
              originalRequestId: job.original_request_id,
            },
            signal: controller.signal,
          });
        } catch (err) {
          if (controller.signal.aborted) {
            timedOut = true;
            error_body = `delivery timed out after ${timeoutMs}ms`;
          } else {
            networkError = true;
            error_body = err instanceof Error ? err.message : String(err);
          }
        } finally {
          clearTimeout(timeoutHandle);
          clearInterval(heartbeatHandle);
        }

        const classification = await classifyDelivery({
          timedOut,
          networkError,
          response,
          error_body,
          attempt: job.attempt,
          max_attempts: job.max_attempts,
          now: now(),
        });

        const recordedAt = now();
        if (classification.kind === "succeeded") {
          const { error } = await recordAttemptResultJob(dbKey, {
            id: job.id,
            now: recordedAt,
            outcome: "succeeded",
            result: { status_code: classification.status_code },
          });
          if (error) {
            logError(error);
          }
        } else if (classification.kind === "retry") {
          const backoffMs = Math.max(
            computeBackoffMs(job.attempt),
            classification.retryAfterMs ?? 0,
          );
          const { error } = await recordAttemptResultJob(dbKey, {
            id: job.id,
            now: recordedAt,
            outcome: "retry",
            run_at: new Date(recordedAt.getTime() + backoffMs),
            result: {
              status_code: classification.status_code,
              error_body: classification.error_body,
            },
          });
          if (error) {
            logError(error);
          }
        } else {
          const { error } = await recordAttemptResultJob(dbKey, {
            id: job.id,
            now: recordedAt,
            outcome: "dead",
            result: {
              status_code: classification.status_code,
              error_body: classification.error_body,
              terminal_reason: classification.terminal_reason,
            },
          });
          if (error) {
            logError(error);
          }
          // Retries exhausted (or a permanent failure): worth an issue. A
          // Diagnostics test job carries its `[diag:…]` tag as the dedupe
          // key; keep the tag so it groups and clears as a test signal.
          const diagTag = job.dedupe_key?.startsWith("[diag:") ? job.dedupe_key : null;
          reportWarning(diagTag ? `${diagTag}: job went dead: ${job.operation_id}` : `job went dead: ${job.operation_id}`, {
            fingerprint: diagTag ? undefined : `jobs.dead:${job.operation_id}`,
            extra: {
              jobId: job.id,
              statusCode: classification.status_code,
              terminalReason: classification.terminal_reason,
            },
          });
        }

        // The handler's change event comes back in a response header rather
        // than being published when the response finished: publishing now,
        // after the outcome is saved, means clients refetching on it see it.
        const changeEvent = response ? readDeferredChangeEvent(response.headers) : undefined;
        if (changeEvent) {
          try {
            options.publishChange(changeEvent);
          } catch (err) {
            logError(err instanceof Error ? err : new Error(String(err)));
          }
        }

        endTimer(classification.metricStatus);
      });
    });
  }

  async function claimPass(): Promise<void> {
    if (stopped) {
      return;
    }

    while (!stopped && inFlight < GLOBAL_CONCURRENCY) {
      const { result: job, error } = await claimNextJob(dbKey, {
        now: new Date(),
      });
      if (error) {
        logError(error);
        break;
      }
      if (!job) {
        break;
      }

      inFlight += 1;
      void deliverOne(job, operations)
        .catch((err) => {
          logError(err);
        })
        .finally(() => {
          inFlight -= 1;
          notifyIdle();
          if (!stopped) {
            scheduleClaimPass();
          }
        });
    }
  }

  // Startup: recover stalled, sample depth, then begin polling.
  try {
    await recoverStalled(new Date());
  } catch (err) {
    logError(err);
  }
  await sampleQueueDepth();
  scheduleClaimPass();

  const pollTimer = setInterval(() => {
    scheduleClaimPass();
  }, CLAIM_POLL_INTERVAL_MS);

  const stallTimer = setInterval(() => {
    void recoverStalled(new Date()).then(() => sampleQueueDepth());
  }, STALL_RECOVERY_INTERVAL_MS);

  const retentionTimer = setInterval(() => {
    void retentionSweep(new Date());
  }, RETENTION_SWEEP_INTERVAL_MS);

  log.info("Jobs service startup complete.");

  const handle: JobsRuntimeHandle = {
    wake,
    stop: async () => {
      if (stopped) {
        return;
      }
      stopped = true;
      if (activeWake === wake) {
        activeWake = undefined;
      }
      clearInterval(pollTimer);
      clearInterval(stallTimer);
      clearInterval(retentionTimer);
      await waitForIdle();
      await caller.close();
      log.info("Jobs service stopped.");
    },
  };
  // On SIGTERM, stop claiming and let running jobs finish.
  onShutdown("jobs", handle.stop);
  return handle;
}

/** @internal test helper — clear module wake registration. */
export function _resetJobsWakeForTests(): void {
  activeWake = undefined;
}

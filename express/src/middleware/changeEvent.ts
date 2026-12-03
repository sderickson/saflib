import type { Handler, Request, Response } from "express";
import type { ChangeEmitter, ChangeEvent } from "@saflib/notify";
import { safContextStorage } from "@saflib/node";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Response header carrying a job delivery's change event back to the jobs
 * runtime (base64url JSON), which publishes it once the job's status is saved.
 * See {@link readDeferredChangeEvent}.
 */
export const DEFERRED_CHANGE_EVENT_HEADER = "x-saf-change-event";

export interface CreateChangeEventMiddlewareOptions {
  /** Publishes change hints for channel subscribers. */
  emitter: ChangeEmitter;
  /**
   * Resolve the channel to publish on for this request (the caller
   * decides what a channel means and names it accordingly, e.g.
   * `"org:<id>"`). Return undefined/null/empty to skip publishing.
   */
  getChannelId: (req: Request) => string | undefined | null;
  /** operationIds that should never publish (e.g. noisy CSP reports). */
  skipOperationIds?: ReadonlySet<string> | readonly string[];
}

function toStringParams(
  params: Request["params"],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) {
      continue;
    }
    out[key] = Array.isArray(value) ? value.join(",") : String(value);
  }
  return out;
}

/**
 * Publishes a ChangeEvent on the resolved channel after a non-read request.
 * Mount after OpenAPI binding so `req.openapi.schema.operationId` is set.
 *
 * - Foreground requests publish when a 2xx response finishes.
 * - Job deliveries (the request context has a `jobId`) don't publish: the
 *   jobs runtime records the job's outcome only after the response arrives,
 *   so a client refetching on the event would still see the job running. The
 *   event goes back in the {@link DEFERRED_CHANGE_EVENT_HEADER} response
 *   header, whatever the status, and the runtime publishes it once the
 *   outcome (succeeded, retry or dead) is saved.
 */
export const createChangeEventMiddleware = (
  options: CreateChangeEventMiddlewareOptions,
): Handler => {
  const { emitter, getChannelId } = options;
  const skipOperationIds = options.skipOperationIds
    ? new Set(options.skipOperationIds)
    : undefined;

  const eventFor = (req: Request): ChangeEvent | undefined => {
    const method = (req.method ?? "").toUpperCase();
    if (SAFE_METHODS.has(method)) {
      return undefined;
    }
    const operationId = req.openapi?.schema?.operationId;
    if (!operationId || skipOperationIds?.has(operationId)) {
      return undefined;
    }
    const channelId = getChannelId(req);
    if (!channelId) {
      return undefined;
    }
    return {
      operation_id: operationId,
      params: toStringParams(req.params),
      channel_id: channelId,
    };
  };

  return (req, res, next) => {
    if (safContextStorage.getStore()?.jobId) {
      deferUntilHeaders(res, () => {
        const event = eventFor(req);
        if (event) {
          res.setHeader(DEFERRED_CHANGE_EVENT_HEADER, encodeChangeEvent(event));
        }
      });
      next();
      return;
    }

    res.on("finish", () => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        return;
      }
      const event = eventFor(req);
      if (event) {
        emitter.publish(event);
      }
    });
    next();
  };
};

/** Runs `beforeHeaders` just before the response's headers are written. */
function deferUntilHeaders(res: Response, beforeHeaders: () => void): void {
  const writeHead = res.writeHead;
  let ran = false;
  res.writeHead = function (this: Response, ...args: unknown[]) {
    if (!ran) {
      ran = true;
      beforeHeaders();
    }
    return (writeHead as (...a: unknown[]) => Response).apply(this, args);
  } as Response["writeHead"];
}

function encodeChangeEvent(event: ChangeEvent): string {
  return Buffer.from(JSON.stringify(event), "utf8").toString("base64url");
}

/**
 * The change event a job delivery's response carries in
 * {@link DEFERRED_CHANGE_EVENT_HEADER}, or undefined when there is none (or
 * it doesn't parse). The jobs runtime publishes it after saving the outcome.
 */
export function readDeferredChangeEvent(
  headers: Pick<Headers, "get">,
): ChangeEvent | undefined {
  const raw = headers.get(DEFERRED_CHANGE_EVENT_HEADER);
  if (!raw) {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as ChangeEvent).operation_id === "string" &&
      typeof (parsed as ChangeEvent).channel_id === "string" &&
      (parsed as ChangeEvent).params &&
      typeof (parsed as ChangeEvent).params === "object"
    ) {
      return parsed as ChangeEvent;
    }
  } catch {
    // Not ours, or corrupted: nothing to publish.
  }
  return undefined;
}

import TransportStream from "winston-transport";
import type { TransformableInfo } from "logform";
import type { DbKey } from "@saflib/drizzle";
import type { RedactOptions, RedactionDetection } from "@saflib/utils/redact";
import { logLevels, type LogLevel } from "./schema.ts";
import { logsDropped } from "./metrics.ts";
import { pruneLogs, type RetentionOptions } from "./retention.ts";
import { prepareLogLine, writeLogLines, type PreparedLogLine } from "./ingest.ts";

const SPLAT = Symbol.for("splat");

/** Keys the SAF logger sets itself; everything else on `info` is a field. */
const CONTEXT_KEYS = new Set([
  "level",
  "message",
  "timestamp",
  "service_name",
  "subsystem_name",
  "operation_name",
  "request_id",
  "user_id",
  "context_kind",
  "context_id",
  "splat",
]);

export interface RedactionEvent {
  detections: RedactionDetection[];
  /** Template of the (redacted) message, for grouping the follow-up issue. */
  templateHash: string;
  template: string;
  serviceName: string | null;
  operationName: string | null;
}

export interface PersistentLogTransportOptions {
  getDbKey: () => DbKey;
  /** Least severe level persisted. Default `http` (includes the one-per-request lines). */
  minLevel?: (typeof logLevels)[number];
  /** Default 1000ms. */
  flushIntervalMs?: number;
  /** Lines held in memory before new ones are dropped. Default 10,000. */
  maxQueue?: number;
  redact?: RedactOptions;
  /**
   * Called for each line where redaction masked something, so the caller can
   * raise an issue to fix the log call. Must not throw or log synchronously
   * through this transport.
   */
  onRedaction?: (event: RedactionEvent) => void;
  /** Retention limits, applied every `retentionIntervalMs` (default 10 min). */
  retention?: RetentionOptions;
  retentionIntervalMs?: number;
}


function str(v: unknown): string | null {
  return typeof v === "string" && v !== "" && v !== "-" ? v : null;
}

function extractFields(info: TransformableInfo): Record<string, unknown> | undefined {
  const splat = (info as Record<symbol, unknown>)[SPLAT];
  if (Array.isArray(splat) && splat.length > 0) {
    const first = splat.length === 1 ? splat[0] : { args: splat };
    if (first && typeof first === "object" && !Array.isArray(first)) {
      return first as Record<string, unknown>;
    }
    return { value: first };
  }
  const rest: Record<string, unknown> = {};
  let found = false;
  for (const key of Object.keys(info)) {
    if (CONTEXT_KEYS.has(key)) continue;
    rest[key] = (info as Record<string, unknown>)[key];
    found = true;
  }
  return found ? rest : undefined;
}


/**
 * Winston transport that persists redacted log lines to `node-log-db`.
 * Never blocks or fails the caller: lines are queued and written in batches
 * on a timer; when the queue is full, new lines are dropped and counted.
 */
export class PersistentLogTransport extends TransportStream {
  private readonly options: PersistentLogTransportOptions;
  private readonly maxLevelNum: number;
  private queue: PreparedLogLine[] = [];
  private flushing = false;
  private readonly flushTimer: NodeJS.Timeout;
  private readonly retentionTimer: NodeJS.Timeout;

  constructor(options: PersistentLogTransportOptions) {
    super({ level: options.minLevel ?? "http" });
    this.options = options;
    this.maxLevelNum = logLevels.indexOf(options.minLevel ?? "http");
    this.flushTimer = setInterval(() => this.flush(), options.flushIntervalMs ?? 1000);
    this.flushTimer.unref();
    this.retentionTimer = setInterval(
      () => this.applyRetention(),
      options.retentionIntervalMs ?? 10 * 60_000,
    );
    this.retentionTimer.unref();
  }

  override log(info: TransformableInfo, callback: () => void): void {
    try {
      this.enqueue(info);
    } catch (e) {
      // Never throw into the caller's log statement.
      logsDropped.inc({ reason: "error" });
      console.error("node-log-db: could not queue log line", e);
    }
    callback();
  }

  private enqueue(info: TransformableInfo) {
    if (this.flushing) {
      // Logged synchronously by our own write path; persisting it could loop.
      logsDropped.inc({ reason: "reentrant" });
      return;
    }
    const levelNum = logLevels.indexOf(info.level as (typeof logLevels)[number]);
    if (levelNum < 0 || levelNum > this.maxLevelNum) return;
    if (this.queue.length >= (this.options.maxQueue ?? 10_000)) {
      logsDropped.inc({ reason: "queue_full" });
      return;
    }

    const rawMessage = typeof info.message === "string" ? info.message : String(info.message);
    // A product event (`analytics.capture` logs `product_event: <name>`) gets
    // its own column; the rest of the fields are its properties.
    const allFields = extractFields(info);
    const event = typeof allFields?.product_event === "string" ? allFields.product_event.slice(0, 200) : null;
    let fields = allFields;
    if (event !== null && allFields) {
      const { product_event: _e, ...rest } = allFields;
      fields = rest;
    }
    const { line, detections } = prepareLogLine(
      {
        ts: new Date(),
        level: info.level as LogLevel,
        service_name: str(info.service_name),
        subsystem_name: str(info.subsystem_name),
        operation_name: str(info.operation_name),
        request_id: str(info.request_id),
        user_id: str(info.user_id),
        context_kind: str(info.context_kind),
        context_id: str(info.context_id),
        message: rawMessage,
        fields,
        event,
      },
      this.options.redact,
    );

    if (detections.length > 0) {
      try {
        this.options.onRedaction?.({
          detections,
          templateHash: line.template_hash,
          template: line.template,
          serviceName: line.service_name,
          operationName: line.operation_name,
        });
      } catch {
        // The hook is best-effort.
      }
    }

    this.queue.push(line);
  }

  /** Write queued lines and update templates in one transaction. Synchronous. */
  flush(): void {
    if (this.queue.length === 0 || this.flushing) return;
    const batch = this.queue;
    this.queue = [];
    this.flushing = true;
    try {
      writeLogLines(this.options.getDbKey(), batch);
    } catch (e) {
      logsDropped.inc({ reason: "write_failed" }, batch.length);
      console.error("node-log-db: failed to write log batch", e);
    } finally {
      this.flushing = false;
    }
  }

  private applyRetention() {
    this.flushing = true;
    try {
      pruneLogs(this.options.getDbKey(), this.options.retention);
    } catch (e) {
      console.error("node-log-db: retention failed", e);
    } finally {
      this.flushing = false;
    }
  }

  override close(): void {
    clearInterval(this.flushTimer);
    clearInterval(this.retentionTimer);
    this.flush();
  }
}

export function createPersistentLogTransport(options: PersistentLogTransportOptions) {
  return new PersistentLogTransport(options);
}

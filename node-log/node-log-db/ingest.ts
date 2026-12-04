import type { DbKey } from "@saflib/drizzle";
import {
  redactLogEntry,
  type RedactOptions,
  type RedactionDetection,
} from "@saflib/utils/redact";
import { logsDbManager } from "./instances.ts";
import { logLevels, type LogLevel } from "./schema.ts";
import { normalizeTemplate, templateHash } from "./templates.ts";
import { logRedactions, logsWritten } from "./metrics.ts";

const MAX_MESSAGE_CHARS = 4000;
const MAX_FIELDS_CHARS = 8000;

/**
 * One log line to persist, before redaction. The transport builds these from
 * Winston's `info`; `ingestLogLines` takes them from outside the process
 * (platform services' logs, posted by a log shipper).
 */
export interface LogLineInput {
  ts: Date;
  level: LogLevel;
  service_name: string | null;
  subsystem_name?: string | null;
  operation_name?: string | null;
  request_id?: string | null;
  user_id?: string | null;
  context_kind?: string | null;
  context_id?: string | null;
  message: string;
  fields?: Record<string, unknown>;
  event?: string | null;
}

/** A redacted line, ready to write, with its template. */
export interface PreparedLogLine {
  ts: number;
  level: string;
  level_num: number;
  service_name: string | null;
  subsystem_name: string | null;
  operation_name: string | null;
  request_id: string | null;
  user_id: string | null;
  context_kind: string | null;
  context_id: string | null;
  template_hash: string;
  template: string;
  message: string;
  fields: string | null;
  redactions: number;
  event: string | null;
}

function serializeFields(fields: Record<string, unknown> | undefined): string | null {
  if (!fields || Object.keys(fields).length === 0) return null;
  const json = JSON.stringify(fields, (_k, v) => (typeof v === "bigint" ? v.toString() : v));
  if (json.length <= MAX_FIELDS_CHARS) return json;
  return JSON.stringify({ _truncated: true, preview: json.slice(0, MAX_FIELDS_CHARS - 100) });
}

/**
 * Redacts a line and computes its template. Counts redactions in metrics;
 * the caller decides what else to do about `detections`.
 */
export function prepareLogLine(
  input: LogLineInput,
  redact?: RedactOptions,
): { line: PreparedLogLine; detections: RedactionDetection[] } {
  const redacted = redactLogEntry(
    { message: input.message.slice(0, MAX_MESSAGE_CHARS), fields: input.fields },
    redact,
  );
  const template = normalizeTemplate(redacted.value.message);
  for (const d of redacted.detections) logRedactions.inc({ kind: d.kind });
  return {
    detections: redacted.detections,
    line: {
      ts: input.ts.getTime(),
      level: input.level,
      level_num: logLevels.indexOf(input.level),
      service_name: input.service_name,
      subsystem_name: input.subsystem_name ?? null,
      operation_name: input.operation_name ?? null,
      request_id: input.request_id ?? null,
      user_id: input.user_id ?? null,
      context_kind: input.context_kind ?? null,
      context_id: input.context_id ?? null,
      template_hash: templateHash(input.service_name, template),
      template,
      message: redacted.value.message,
      fields: serializeFields(redacted.value.fields),
      redactions: redacted.detections.length,
      event: input.event ?? null,
    },
  };
}

/** Writes prepared lines and updates their templates in one transaction. Synchronous; throws on failure. */
export function writeLogLines(dbKey: DbKey, lines: PreparedLogLine[]): void {
  if (lines.length === 0) return;
  const client = logsDbManager.get(dbKey)!.$client;
  const insertEntry = client.prepare(
    `INSERT INTO log_entries (ts, level, level_num, service_name, subsystem_name, operation_name, request_id, user_id, context_kind, context_id, template_hash, message, fields, redactions, event)
     VALUES (@ts, @level, @level_num, @service_name, @subsystem_name, @operation_name, @request_id, @user_id, @context_kind, @context_id, @template_hash, @message, @fields, @redactions, @event)`,
  );
  const upsertTemplate = client.prepare(
    `INSERT INTO log_templates (hash, template, level, service_name, first_seen, last_seen, count)
     VALUES (@hash, @template, @level, @service_name, @ts, @ts, @n)
     ON CONFLICT(hash) DO UPDATE SET last_seen = MAX(last_seen, excluded.last_seen), count = count + excluded.count`,
  );
  const write = client.transaction((entries: PreparedLogLine[]) => {
    const perTemplate = new Map<string, { e: PreparedLogLine; n: number; last: number }>();
    for (const e of entries) {
      const { template: _t, ...row } = e;
      insertEntry.run(row);
      const agg = perTemplate.get(e.template_hash);
      if (agg) {
        agg.n += 1;
        agg.last = Math.max(agg.last, e.ts);
      } else {
        perTemplate.set(e.template_hash, { e, n: 1, last: e.ts });
      }
    }
    for (const { e, n, last } of perTemplate.values()) {
      upsertTemplate.run({
        hash: e.template_hash,
        template: e.template,
        level: e.level,
        service_name: e.service_name,
        ts: last,
        n,
      });
    }
  });
  write(lines);
  for (const e of lines) logsWritten.inc({ level: e.level });
}

/**
 * Persists lines that came from outside this process (a platform service's
 * logs, posted by the log shipper): redacted and templated like the app's
 * own, written at once. Retention is the transport's job. Returns how many
 * were written.
 */
export function ingestLogLines(
  dbKey: DbKey,
  lines: LogLineInput[],
  options: { redact?: RedactOptions } = {},
): number {
  const prepared = lines.map((l) => prepareLogLine(l, options.redact).line);
  writeLogLines(dbKey, prepared);
  return prepared.length;
}

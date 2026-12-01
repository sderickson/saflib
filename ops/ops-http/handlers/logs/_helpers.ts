import type { LogEntry, LogGroup, TemplateWithWindowCount } from "@saflib/node-log-db";
import type {
  OpsLogEntryResponse,
  OpsLogGroupResponse,
  OpsLogTemplateResponse,
} from "@saflib/ops-spec";

export const DAY_MS = 86_400_000;

/** Free text goes under `untrusted`: it can contain outside content. */
export function mapLogEntry(e: LogEntry): OpsLogEntryResponse {
  return {
    id: e.id,
    ts: e.ts.toISOString(),
    level: e.level,
    service_name: e.service_name,
    subsystem_name: e.subsystem_name,
    operation_name: e.operation_name,
    request_id: e.request_id,
    user_id: e.user_id,
    context_kind: e.context_kind,
    context_id: e.context_id,
    template_hash: e.template_hash,
    redactions: e.redactions,
    untrusted: { message: e.message, fields: e.fields },
  };
}

export function mapLogGroup(g: LogGroup): OpsLogGroupResponse {
  return {
    kind: g.kind,
    context_id: g.context_id,
    line_id: g.line_id,
    first_ts: g.first_ts.toISOString(),
    last_ts: g.last_ts.toISOString(),
    count: g.count,
    errors: g.errors,
    warnings: g.warnings,
    user_id: g.user_id,
    operation_name: g.operation_name,
    service_name: g.service_name,
    request: g.request,
    untrusted: { first_message: g.first_message },
  };
}

export function mapLogTemplate(t: TemplateWithWindowCount): OpsLogTemplateResponse {
  return {
    hash: t.hash,
    level: t.level,
    service_name: t.service_name,
    first_seen: t.first_seen.toISOString(),
    last_seen: t.last_seen.toISOString(),
    count: t.count,
    window_count: t.window_count,
    untrusted: { template: t.template, sample_message: t.sample_message },
  };
}

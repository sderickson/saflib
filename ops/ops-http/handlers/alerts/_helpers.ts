import { type OpsAlert } from "@saflib/ops-db";
import type { OpsAlertResponse } from "@saflib/ops-spec";

/**
 * The always-firing heartbeat rule. Alertmanager sends it to each app's
 * webhook to prove delivery works; it is never an alert to act on.
 */
export const WATCHDOG_ALERTNAME = "Watchdog";

/** How long without a Watchdog delivery before the pipeline counts as broken. */
export const PIPELINE_STALE_MS = 15 * 60_000;

export function parseObject(json: string): Record<string, string> {
  try {
    const v = JSON.parse(json) as unknown;
    return v && typeof v === "object" ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function mapAlert(a: OpsAlert): OpsAlertResponse {
  return {
    id: a.id,
    fingerprint: a.fingerprint,
    alertname: a.alertname,
    severity: a.severity,
    status: a.status,
    labels: parseObject(a.labels),
    starts_at: a.starts_at.toISOString(),
    ends_at: a.ends_at?.toISOString() ?? null,
    last_received_at: a.last_received_at.toISOString(),
    acked_at: a.acked_at?.toISOString() ?? null,
    acked_by: a.acked_by,
    resolved_by: a.resolved_by,
    untrusted: { annotations: parseObject(a.annotations) },
  };
}

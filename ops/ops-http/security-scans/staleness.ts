import type { OpsSecurityScanEntity, OpsSecurityScanKind } from "@saflib/ops-db";

const DAY_MS = 86_400_000;

/**
 * How long each kind of scan can go without a report before it counts as
 * stale: its cadence plus a grace period (weekly scans get 8 days, the daily
 * canary 2).
 */
export const SECURITY_SCAN_STALE_AFTER_DAYS: Record<OpsSecurityScanKind, number> = {
  zap: 8,
  testssl: 8,
  nmap: 8,
  trivy: 8,
  canary: 2,
};

/** Whether a scan's latest report is older than its kind allows. */
export function isSecurityScanStale(scan: Pick<OpsSecurityScanEntity, "kind" | "ran_at">, now: Date): boolean {
  return now.getTime() - scan.ran_at.getTime() > SECURITY_SCAN_STALE_AFTER_DAYS[scan.kind] * DAY_MS;
}

import client from "@prometheus-io/client";
import type { DbKey } from "@saflib/drizzle";
import { listLatestSecurityScans, listSecurityScanAcks } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { isSecurityScanStale } from "./staleness.ts";
import { effectiveScanStatus, indexAcks } from "./effective-status.ts";

/** Get-or-create, so creating the router twice (tests) doesn't throw. */
function gauge(name: string, help: string, collect: (g: client.Gauge<string>) => Promise<void>) {
  const existing = client.register.getSingleMetric(name);
  if (existing) client.register.removeSingleMetric(name);
  return new client.Gauge({
    name,
    help,
    labelNames: ["kind", "target"],
    async collect() {
      await collect(this);
    },
  });
}

/**
 * Each scan's latest report as metrics, so the alert rules (and the notifier
 * behind them) see failures and silence:
 *
 * - `saf_security_scan_failed{kind,target}`: 1 when the latest report failed
 *   on findings nobody acknowledged (its effective status).
 * - `saf_security_scan_stale{kind,target}`: 1 when no report arrived within
 *   the kind's cadence plus grace.
 */
export function registerSecurityScanMetrics(dbKey: DbKey) {
  let cache: { at: number; scans: Awaited<ReturnType<typeof read>> } | undefined;
  const read = async () => {
    try {
      const scans = await throwError(listLatestSecurityScans(dbKey));
      const acked = indexAcks(await throwError(listSecurityScanAcks(dbKey)));
      return scans.map((s) => ({ ...s, status: effectiveScanStatus(s, acked) }));
    } catch {
      return null;
    }
  };
  // One read serves both gauges of a scrape.
  const latest = async () => {
    if (!cache || Date.now() - cache.at > 10_000) cache = { at: Date.now(), scans: await read() };
    return cache.scans;
  };

  gauge("saf_security_scan_failed", "1 when a security scan's latest report failed", async (g) => {
    g.reset();
    for (const s of (await latest()) ?? []) g.set({ kind: s.kind, target: s.target }, s.status === "fail" ? 1 : 0);
  });
  gauge("saf_security_scan_stale", "1 when a security scan hasn't reported within its cadence plus grace", async (g) => {
    g.reset();
    const now = new Date();
    for (const s of (await latest()) ?? []) g.set({ kind: s.kind, target: s.target }, isSecurityScanStale(s, now) ? 1 : 0);
  });
}

import { listLatestSecurityScans, listSecurityScanAcks, type OpsSecurityScanEntity } from "@saflib/ops-db";
import type { DbKey } from "@saflib/drizzle";
import { throwError } from "@saflib/utils";
import type { DigestTile, DigestTileProvider } from "../digest/tiles.ts";
import { isSecurityScanStale } from "./staleness.ts";
import { effectiveScanStatus, indexAcks } from "./effective-status.ts";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The Overview row for security scans, from each scan's latest report (pass
 * its effective status, so acknowledged findings don't count): red when one
 * failed or stopped reporting, otherwise green (warnings are only counted).
 */
export function summarizeSecurityScans(
  scans: Pick<OpsSecurityScanEntity, "kind" | "target" | "status" | "ran_at">[],
  now: Date,
): Pick<DigestTile, "value" | "detail" | "tone"> {
  const name = (s: (typeof scans)[number]) => `${s.kind} ${s.target}`;
  const failed = scans.filter((s) => s.status === "fail");
  const stale = scans.filter((s) => isSecurityScanStale(s, now));
  const warned = scans.filter((s) => s.status === "warn");
  if (failed.length || stale.length) {
    const parts = [
      failed.length ? `${plural(failed.length, "scan")} failed` : "",
      stale.length ? `${plural(stale.length, "scan")} stopped reporting` : "",
    ].filter(Boolean);
    const detail = [...failed.map((s) => `${name(s)} failed`), ...stale.map((s) => `${name(s)} stale`)].slice(0, 3).join("; ");
    return { value: parts.join(", "), detail, tone: "bad" };
  }
  // Warnings are findings with no fix released yet, or ones that don't fail
  // a scan: worth a look on the Scans page, not a yellow row. Base images
  // nearly always have some, so counting them would keep the row from ever
  // going green.
  const reporting = `${plural(scans.length, "scan")} reporting`;
  if (warned.length) {
    return { value: "All pass", detail: `${reporting} · ${warned.length} with warnings`, tone: "ok" };
  }
  return { value: "All pass", detail: reporting, tone: "ok" };
}

/**
 * Overview tile. Every product should be scanned, so it always shows, in
 * every environment: with no reports yet it warns.
 */
export function securityScansTile(dbKey: DbKey, now: () => Date = () => new Date()): DigestTileProvider {
  const base = { key: "security-scans", group: "system" as const, label: "Security scans" };
  return {
    key: base.key,
    label: base.label,
    async tiles() {
      const scans = await throwError(listLatestSecurityScans(dbKey));
      if (scans.length === 0) {
        return { ...base, value: "None reported", detail: "No scan has reported here yet (saf-ops run-scans)", tone: "warn" };
      }
      const acked = indexAcks(await throwError(listSecurityScanAcks(dbKey, now())));
      const effective = scans.map((s) => ({ ...s, status: effectiveScanStatus(s, acked) }));
      return { ...base, ...summarizeSecurityScans(effective, now()) };
    },
  };
}

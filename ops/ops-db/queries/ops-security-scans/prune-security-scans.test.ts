import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { recordSecurityScan } from "./record-security-scan.ts";
import { listSecurityScanHistory } from "./list-security-scan-history.ts";
import { pruneSecurityScans } from "./prune-security-scans.ts";
import { makeScanParams } from "../../test-helpers/security-scan.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const record = (overrides: Parameters<typeof makeScanParams>[0]) =>
  throwError(recordSecurityScan(dbKey, makeScanParams(overrides)));

describe("pruneSecurityScans", () => {
  it("deletes reports older than the cutoff but keeps each scan's latest", async () => {
    await record({ ran_at: new Date("2026-01-01T03:00:00Z") });
    const recent = await record({ ran_at: new Date("2026-11-27T03:00:00Z") });
    // A scan that stopped reporting long ago: its last report stays.
    const stopped = await record({ kind: "nmap", target: "vm-1", ran_at: new Date("2026-02-01T03:00:00Z") });

    const deleted = await throwError(pruneSecurityScans(dbKey, new Date("2026-06-01T00:00:00Z")));
    expect(deleted).toBe(1);
    const app = await throwError(listSecurityScanHistory(dbKey, { kind: "trivy", target: "app" }));
    expect(app.map((r) => r.id)).toEqual([recent.id]);
    const vm = await throwError(listSecurityScanHistory(dbKey, { kind: "nmap", target: "vm-1" }));
    expect(vm.map((r) => r.id)).toEqual([stopped.id]);
  });

  it("deletes nothing when nothing is old enough, or there are no reports", async () => {
    expect(await throwError(pruneSecurityScans(dbKey, new Date("2026-06-01T00:00:00Z")))).toBe(0);
    await record({ ran_at: new Date("2026-11-27T03:00:00Z") });
    await record({ ran_at: new Date("2026-11-28T03:00:00Z") });
    expect(await throwError(pruneSecurityScans(dbKey, new Date("2026-06-01T00:00:00Z")))).toBe(0);
  });
});

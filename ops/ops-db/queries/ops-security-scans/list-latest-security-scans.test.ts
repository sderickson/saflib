import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { recordSecurityScan } from "./record-security-scan.ts";
import { listLatestSecurityScans } from "./list-latest-security-scans.ts";
import { makeScanParams } from "../../test-helpers/security-scan.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const record = (overrides: Parameters<typeof makeScanParams>[0]) =>
  throwError(recordSecurityScan(dbKey, makeScanParams(overrides)));

describe("listLatestSecurityScans", () => {
  it("returns the newest report per kind and target", async () => {
    await record({ target: "app", ran_at: new Date("2026-11-20T03:00:00Z"), status: "fail" });
    const appNow = await record({ target: "app", ran_at: new Date("2026-11-27T03:00:00Z") });
    const web = await record({ target: "web", ran_at: new Date("2026-11-01T03:00:00Z") });
    const nmap = await record({ kind: "nmap", target: "vm-1" });

    const latest = await throwError(listLatestSecurityScans(dbKey));
    expect(latest.map((r) => r.id)).toEqual([nmap.id, appNow.id, web.id]);
  });

  it("breaks ties on run time by arrival", async () => {
    await record({ received_at: new Date("2026-11-27T03:05:00Z") });
    const later = await record({ received_at: new Date("2026-11-27T03:06:00Z") });
    expect((await throwError(listLatestSecurityScans(dbKey))).map((r) => r.id)).toEqual([later.id]);
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { recordSecurityScan } from "./record-security-scan.ts";
import { listSecurityScanHistory } from "./list-security-scan-history.ts";
import { makeScanParams } from "../../test-helpers/security-scan.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const record = (overrides: Parameters<typeof makeScanParams>[0]) =>
  throwError(recordSecurityScan(dbKey, makeScanParams(overrides)));

describe("listSecurityScanHistory", () => {
  it("lists one scan's reports newest first, up to a limit", async () => {
    const old = await record({ ran_at: new Date("2026-11-13T03:00:00Z") });
    const mid = await record({ ran_at: new Date("2026-11-20T03:00:00Z") });
    const now = await record({ ran_at: new Date("2026-11-27T03:00:00Z") });
    await record({ target: "web" });
    await record({ kind: "zap" });

    const history = await throwError(listSecurityScanHistory(dbKey, { kind: "trivy", target: "app" }));
    expect(history.map((r) => r.id)).toEqual([now.id, mid.id, old.id]);
    const limited = await throwError(listSecurityScanHistory(dbKey, { kind: "trivy", target: "app", limit: 2 }));
    expect(limited.map((r) => r.id)).toEqual([now.id, mid.id]);
  });
});

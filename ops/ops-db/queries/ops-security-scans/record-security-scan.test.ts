import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { recordSecurityScan } from "./record-security-scan.ts";
import { makeScanParams } from "../../test-helpers/security-scan.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});

describe("recordSecurityScan", () => {
  it("stores a report with its findings and summary", async () => {
    const finding = { severity: "high" as const, title: "openssl overread", rule: "CVE-2026-1234", fixable: true };
    const row = await throwError(
      recordSecurityScan(
        dbKey,
        makeScanParams({ status: "fail", findings: [finding], summary: { critical: 0, high: 1, medium: 0, low: 0, info: 0 } }),
      ),
    );
    expect(row.id).toBeTruthy();
    expect(row.findings).toEqual([finding]);
    expect(row.summary.high).toBe(1);
    expect(row.ran_at).toEqual(new Date("2026-11-27T03:00:00Z"));
  });
});

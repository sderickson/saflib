import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { OpsSecurityScanNotFoundError } from "../../errors.ts";
import { makeScanParams } from "../../test-helpers/security-scan.ts";
import { recordSecurityScan } from "./record-security-scan.ts";
import { listLatestSecurityScans } from "./list-latest-security-scans.ts";
import { ackSecurityScanRules } from "./ack-security-scan-rules.ts";
import { listSecurityScanAcks } from "./list-security-scan-acks.ts";
import { removeSecurityScan } from "./remove-security-scan.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});

const at = new Date("2026-11-30T12:00:00Z");

describe("removeSecurityScan", () => {
  it("deletes the scan's reports and acknowledgements, leaving other scans", async () => {
    await throwError(recordSecurityScan(dbKey, makeScanParams({ target: "prom/prometheus:v3.5.0" })));
    await throwError(recordSecurityScan(dbKey, makeScanParams({ target: "prom/prometheus:v3.5.0" })));
    await throwError(recordSecurityScan(dbKey, makeScanParams({ target: "prom/prometheus" })));
    const ack = { kind: "trivy" as const, rules: ["CVE-1"], note: "n", until: new Date("2027-01-01"), by: "user:1", at };
    await throwError(ackSecurityScanRules(dbKey, { ...ack, target: "prom/prometheus:v3.5.0" }));
    await throwError(ackSecurityScanRules(dbKey, { ...ack, target: "prom/prometheus" }));

    expect(await throwError(removeSecurityScan(dbKey, "trivy", "prom/prometheus:v3.5.0"))).toEqual({ reports: 2 });

    const latest = await throwError(listLatestSecurityScans(dbKey));
    expect(latest.map((s) => s.target)).toEqual(["prom/prometheus"]);
    const acks = await throwError(listSecurityScanAcks(dbKey, at));
    expect(acks.map((a) => a.target)).toEqual(["prom/prometheus"]);
  });

  it("says so when there's no such scan", async () => {
    expect((await removeSecurityScan(dbKey, "trivy", "nope")).error).toBeInstanceOf(OpsSecurityScanNotFoundError);
  });
});

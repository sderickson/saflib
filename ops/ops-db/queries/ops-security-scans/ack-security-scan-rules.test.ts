import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { OpsSecurityScanAckNotFoundError } from "../../errors.ts";
import { ackSecurityScanRules } from "./ack-security-scan-rules.ts";
import { listSecurityScanAcks } from "./list-security-scan-acks.ts";
import { removeSecurityScanAck } from "./remove-security-scan-ack.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});

const at = new Date("2026-11-30T12:00:00Z");
const until = new Date("2027-03-01T00:00:00Z");
const base = { kind: "trivy" as const, target: "prom/prometheus:v3.16.0", note: "Not exposed", until, by: "user:1", at };

describe("ackSecurityScanRules", () => {
  it("acknowledges each rule once, and re-acknowledging replaces note, date and who", async () => {
    const first = await throwError(ackSecurityScanRules(dbKey, { ...base, rules: ["CVE-1", "CVE-2", "CVE-1", " "] }));
    expect(first.map((a) => a.rule)).toEqual(["CVE-1", "CVE-2"]);
    const later = new Date("2027-06-01T00:00:00Z");
    const again = await throwError(
      ackSecurityScanRules(dbKey, { ...base, rules: ["CVE-2"], note: "Still not exposed", until: later, by: "ops_token:t" }),
    );
    expect(again[0]).toMatchObject({ id: first[1]!.id, note: "Still not exposed", until: later, acked_by: "ops_token:t" });
    expect(await throwError(listSecurityScanAcks(dbKey, at))).toHaveLength(2);
  });

  it("keeps acknowledgements for different scans apart", async () => {
    await throwError(ackSecurityScanRules(dbKey, { ...base, rules: ["CVE-1"] }));
    await throwError(ackSecurityScanRules(dbKey, { ...base, target: "prom/alertmanager:v0.35.1", rules: ["CVE-1"] }));
    expect(await throwError(listSecurityScanAcks(dbKey, at))).toHaveLength(2);
  });
});

describe("listSecurityScanAcks", () => {
  it("leaves out lapsed acknowledgements", async () => {
    await throwError(ackSecurityScanRules(dbKey, { ...base, rules: ["CVE-1"] }));
    expect(await throwError(listSecurityScanAcks(dbKey, new Date("2027-02-28T00:00:00Z")))).toHaveLength(1);
    expect(await throwError(listSecurityScanAcks(dbKey, until))).toHaveLength(0);
  });
});

describe("removeSecurityScanAck", () => {
  it("removes it, and says so when there's none", async () => {
    const [ack] = await throwError(ackSecurityScanRules(dbKey, { ...base, rules: ["CVE-1"] }));
    expect((await removeSecurityScanAck(dbKey, ack!.id)).result?.rule).toBe("CVE-1");
    expect(await throwError(listSecurityScanAcks(dbKey, at))).toHaveLength(0);
    expect((await removeSecurityScanAck(dbKey, ack!.id)).error).toBeInstanceOf(OpsSecurityScanAckNotFoundError);
  });
});

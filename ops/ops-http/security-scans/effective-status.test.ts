import { describe, it, expect } from "vitest";
import { effectiveScanStatus, indexAcks } from "./effective-status.ts";

const summary = (n: number) => ({ critical: 0, high: n, medium: 0, low: 0, info: 0 });
const scan = {
  kind: "trivy" as const,
  target: "prom/prometheus:v3.16.0",
  status: "fail" as const,
  summary: summary(3),
  findings: [
    { severity: "high" as const, title: "a", rule: "CVE-1", effect: "fail" as const },
    { severity: "high" as const, title: "b", rule: "CVE-2", effect: "warn" as const },
    { severity: "high" as const, title: "c", rule: "CVE-3" },
  ],
};
const acks = (...rules: string[]) => indexAcks(rules.map((rule) => ({ kind: scan.kind, target: scan.target, rule })));

describe("effectiveScanStatus", () => {
  it("is the worst effect among findings nobody acknowledged", () => {
    expect(effectiveScanStatus(scan, acks())).toBe("fail");
    expect(effectiveScanStatus(scan, acks("CVE-1"))).toBe("warn");
    expect(effectiveScanStatus(scan, acks("CVE-1", "CVE-2"))).toBe("pass");
  });

  it("only counts acknowledgements for the same scan", () => {
    const other = indexAcks([{ kind: "trivy", target: "prom/alertmanager:v0.35.1", rule: "CVE-1" }]);
    expect(effectiveScanStatus(scan, other)).toBe("fail");
  });

  it("keeps the reported status for findings without effects", () => {
    const old = { ...scan, findings: scan.findings.map(({ effect: _e, ...f }) => f) };
    expect(effectiveScanStatus(old, acks("CVE-1", "CVE-2", "CVE-3"))).toBe("fail");
  });

  it("keeps the reported status when the report was cut off among findings with effects", () => {
    const cut = { ...scan, summary: summary(5), findings: scan.findings.slice(0, 2) };
    expect(effectiveScanStatus(cut, acks("CVE-1", "CVE-2"))).toBe("fail");
    // Cut off past them: everything that mattered was kept.
    expect(effectiveScanStatus({ ...scan, summary: summary(5) }, acks("CVE-1", "CVE-2"))).toBe("pass");
  });
});

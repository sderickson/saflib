import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseTrivy } from "./trivy.ts";

const fixture = readFileSync(path.join(import.meta.dirname, "fixtures/trivy.json"), "utf-8");

describe("parseTrivy", () => {
  it("turns every vulnerability into a finding, worst first", () => {
    const scan = parseTrivy(fixture);
    expect(scan.summary).toEqual({ critical: 1, high: 1, medium: 1, low: 1, info: 0 });
    // The fixable high fails the scan, so it comes before the unfixable critical, which warns.
    expect(scan.findings[0]).toMatchObject({ rule: "CVE-2026-0001", detail: "installed 3.0.13-1, fixed in 3.0.14-1", fixable: true, effect: "fail" });
    expect(scan.findings[1]).toEqual({
      severity: "critical",
      title: "zlib: heap overflow in inflate when a window is too large",
      rule: "CVE-2026-0002",
      detail: "installed 1:1.2.13",
      location: "zlib1g (registry.example.com/app:latest (debian 12.8))",
      fixable: false,
      effect: "warn",
    });
    expect(scan.findings.slice(2).every((x) => x.effect === undefined)).toBe(true);
  });

  it("fails a strict target on a fixable high or critical finding", () => {
    expect(parseTrivy(fixture).status).toBe("fail");
  });

  it("only warns on high and critical findings for an informational target", () => {
    expect(parseTrivy(fixture, { strict: false }).status).toBe("warn");
  });

  it("warns on a strict target when no serious finding is fixable", () => {
    const report = { Results: [{ Target: "x", Vulnerabilities: [{ VulnerabilityID: "CVE-1", Severity: "HIGH" }] }] };
    expect(parseTrivy(JSON.stringify(report)).status).toBe("warn");
  });

  it("passes a clean image", () => {
    const scan = parseTrivy(JSON.stringify({ SchemaVersion: 2, Results: [{ Target: "x" }] }));
    expect(scan).toEqual({ status: "pass", findings: [], summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 } });
  });

  it("rejects something that isn't a Trivy report", () => {
    expect(() => parseTrivy(JSON.stringify({ hello: "world" }))).toThrow(/Trivy/);
  });
  it("reports a secret in the image without copying it, failing a strict target", () => {
    const json = JSON.stringify({
      SchemaVersion: 2,
      Results: [
        {
          Target: "/app/.env",
          Secrets: [{ RuleID: "aws-access-key-id", Category: "AWS", Severity: "CRITICAL", Title: "AWS Access Key ID", StartLine: 3, Match: "AWS_KEY=AKIAABCDEFGHIJKLMNOP" }],
        },
      ],
    });
    const scan = parseTrivy(json);
    expect(scan.status).toBe("fail");
    expect(scan.findings).toEqual([
      { severity: "critical", title: "Secret in the image: AWS Access Key ID", rule: "aws-access-key-id", location: "/app/.env, line 3", fixable: true, effect: "fail" },
    ]);
    expect(JSON.stringify(scan)).not.toContain("AKIA");
    expect(parseTrivy(json, { strict: false }).status).toBe("warn");
  });
});

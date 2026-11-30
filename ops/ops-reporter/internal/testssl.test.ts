import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseTestssl } from "./testssl.ts";

const fixture = readFileSync(path.join(import.meta.dirname, "fixtures/testssl.json"), "utf-8");

const entry = (severity: string, id = "HSTS", finding = "not offered") => ({ id, ip: "example.com/203.0.113.10", port: "443", severity, finding });

describe("parseTestssl", () => {
  it("fails on critical and high findings, leaving out OK and INFO lines", () => {
    const scan = parseTestssl(fixture);
    expect(scan.status).toBe("fail");
    expect(scan.summary).toEqual({ critical: 1, high: 3, medium: 2, low: 3, info: 1 });
    expect(scan.findings[0]).toEqual({
      severity: "critical",
      title: "cert_chain_of_trust: failed (chain incomplete).",
      rule: "cert_chain_of_trust",
      location: "target.test:443",
      effect: "fail",
    });
    // The chain position isn't part of the rule, so the finding can be followed across runs.
    expect(scan.findings.map((f) => f.rule)).toContain("intermediate_cert_expiration");
  });

  it("warns on medium findings and passes on low ones", () => {
    expect(parseTestssl(JSON.stringify([entry("MEDIUM"), entry("LOW")])).status).toBe("warn");
    expect(parseTestssl(JSON.stringify([entry("LOW"), entry("OK", "TLS1_3", "offered")])).status).toBe("pass");
  });

  it("keeps a check testssl couldn't run as info", () => {
    const scan = parseTestssl(JSON.stringify([{ id: "engine_problem", ip: "/", port: "443", severity: "WARN", finding: "No engine" }]));
    expect(scan).toMatchObject({ status: "pass", findings: [{ severity: "info", title: "Not checked: engine_problem: No engine" }] });
  });

  it("throws when the scan didn't happen, rather than reporting a clean one", () => {
    const fatal = [{ id: "scanProblem", ip: "/", port: "443", severity: "FATAL", finding: "Can't connect to 203.0.113.10:443" }];
    expect(() => parseTestssl(JSON.stringify(fatal))).toThrow(/couldn't scan: Can't connect/);
    expect(() => parseTestssl("[]")).toThrow(/empty/);
  });

  it("reads --jsonfile-pretty output too", () => {
    const pretty = { scanResult: [{ ip: "example.com/203.0.113.10", port: "443", serverDefaults: [entry("HIGH", "cert_expirationStatus", "expired")] }] };
    expect(parseTestssl(JSON.stringify(pretty))).toMatchObject({ status: "fail", findings: [{ location: "example.com:443" }] });
  });

  it("rejects something that isn't testssl output", () => {
    expect(() => parseTestssl("{}")).toThrow(/testssl/);
  });
});

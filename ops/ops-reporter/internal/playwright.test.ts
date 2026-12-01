import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parsePlaywright } from "./playwright.ts";

const fixture = readFileSync(path.join(import.meta.dirname, "fixtures/playwright.json"), "utf-8");

const run = (status: string) =>
  JSON.stringify({
    suites: [{ title: "a.spec.ts", file: "a.spec.ts", specs: [{ title: "HSTS is set", file: "a.spec.ts", line: 3, tests: [{ status, results: [] }] }] }],
    errors: [],
  });

describe("parsePlaywright", () => {
  it("fails on a failed test, with its name and error (colors removed)", () => {
    const scan = parsePlaywright(fixture);
    expect(scan.status).toBe("fail");
    // The passing and skipped tests aren't findings.
    expect(scan.findings).toHaveLength(1);
    expect(scan.findings[0]).toMatchObject({
      severity: "high",
      title: "transport › cookies are Secure @canary",
      location: "canary.spec.ts:4",
    });
    expect(scan.findings[0]!.detail).toContain('Received string:    "SameSite=Lax"');
    expect(scan.findings[0]!.detail).not.toContain("\u001b[");
  });

  it("passes when every test passed, and warns on a flaky one", () => {
    expect(parsePlaywright(run("expected"))).toEqual({ status: "pass", findings: [], summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 } });
    expect(parsePlaywright(run("flaky"))).toMatchObject({ status: "warn", findings: [{ severity: "low", title: "Flaky: HSTS is set" }] });
  });

  it("warns when nothing ran, and fails when the run itself errored", () => {
    expect(parsePlaywright(run("skipped"))).toMatchObject({ status: "warn", findings: [{ rule: "no-tests" }] });
    const errored = JSON.stringify({ suites: [], errors: [{ message: "Error: global setup timed out" }] });
    expect(parsePlaywright(errored)).toMatchObject({ status: "fail", findings: [{ rule: "run-error", detail: "Error: global setup timed out" }] });
  });

  it("rejects something that isn't a Playwright report", () => {
    expect(() => parsePlaywright("{}")).toThrow(/Playwright/);
  });
});

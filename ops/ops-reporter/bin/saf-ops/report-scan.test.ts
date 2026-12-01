import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { buildReport, runReportScan, type ReportScanDeps } from "./report-scan.ts";

const fixtures = path.join(import.meta.dirname, "../../internal/fixtures");
const trivy = readFileSync(path.join(fixtures, "trivy.json"), "utf-8");
const nmap = readFileSync(path.join(fixtures, "nmap.xml"), "utf-8");
const now = new Date("2026-11-29T12:00:00Z");

describe("buildReport", () => {
  it("parses trivy output into a report with the run's details", () => {
    const report = buildReport(
      { kind: "trivy", target: "app", file: "t.json", imageDigest: "sha256:abc", commit: "abc123" },
      trivy,
      now,
    );
    expect(report).toMatchObject({ kind: "trivy", target: "app", status: "fail", ran_at: now.toISOString(), image_digest: "sha256:abc", commit: "abc123" });
    expect(report.report_url).toBeUndefined();
  });

  it("passes --no-strict through to the trivy parser", () => {
    expect(buildReport({ kind: "trivy", target: "vendor", file: "t.json", strict: false }, trivy, now).status).toBe("warn");
  });

  it("parses nmap output against the allowed ports", () => {
    const report = buildReport({ kind: "nmap", target: "vm-1", file: "n.xml", allowedPorts: "22,80,443,5432" }, nmap, now);
    expect(report.status).toBe("pass");
  });

  it("applies the --zap-rules file it's given", async () => {
    const zap = readFileSync(path.join(fixtures, "zap.json"), "utf-8");
    const rules = readFileSync(path.join(fixtures, "zap-rules.tsv"), "utf-8");
    expect(buildReport({ kind: "zap", target: "app", file: "z" }, zap, now).summary.info).toBe(1);
    expect(buildReport({ kind: "zap", target: "app", file: "z" }, zap, now, { zapRules: rules }).summary.info).toBe(0);
    const read: string[] = [];
    const { d } = deps({ readFile: async (p) => (read.push(p), p === "rules.tsv" ? rules : zap) });
    await runReportScan({ kind: "zap", target: "app", file: "zap.json", zapRules: "rules.tsv" }, d);
    expect(read).toEqual(["rules.tsv", "zap.json"]);
  });

  it("explains what's missing or wrong", () => {
    expect(() => buildReport({ kind: "nmap", target: "vm-1", file: "n.xml" }, nmap, now)).toThrow(/--allowed-ports/);
    expect(() => buildReport({ kind: "burp", target: "x", file: "z" }, "", now)).toThrow(/--kind must be one of trivy, nmap, zap/);
    expect(() => buildReport({ kind: "trivy", target: "x", file: "t", ranAt: "yesterday" }, trivy, now)).toThrow(/--ran-at/);
  });
});

function deps(overrides: Partial<ReportScanDeps> = {}) {
  const lines: string[] = [];
  const posted: unknown[] = [];
  const d: ReportScanDeps = {
    env: { SAF_OPS_URL: "https://api.example.com", SAF_OPS_TOKEN: "safops_x" },
    readFile: async () => trivy,
    fetch: (async (_url: string, init: RequestInit) => {
      posted.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ scan: { id: "scan_1" } }), { status: 200 });
    }) as unknown as typeof fetch,
    out: (line) => lines.push(line),
    ...overrides,
  };
  return { d, lines, posted };
}

describe("runReportScan", () => {
  it("posts the report and prints a one-line summary", async () => {
    const { d, lines, posted } = deps();
    const code = await runReportScan({ kind: "trivy", target: "app", file: "t.json" }, d);
    expect(code).toBe(0);
    expect(posted).toHaveLength(1);
    expect(lines).toEqual(["trivy app: fail (1 critical, 1 high, 1 medium, 1 low, 0 info), reported as scan_1"]);
  });

  it("exits 1 on a failed scan with --exit-on-fail, after reporting it", async () => {
    const { d, posted } = deps();
    expect(await runReportScan({ kind: "trivy", target: "app", file: "t.json", exitOnFail: true }, d)).toBe(1);
    expect(posted).toHaveLength(1);
  });

  it("prints instead of posting with --dry-run, without needing credentials", async () => {
    const { d, lines, posted } = deps({ env: {} });
    await runReportScan({ kind: "trivy", target: "app", file: "t.json", dryRun: true }, d);
    expect(posted).toHaveLength(0);
    expect(JSON.parse(lines[0]!)).toMatchObject({ kind: "trivy", status: "fail" });
  });

  it("asks for the URL and token when they're missing", async () => {
    const { d } = deps({ env: {} });
    await expect(runReportScan({ kind: "trivy", target: "app", file: "t.json" }, d)).rejects.toThrow(/SAF_OPS_URL/);
  });
});

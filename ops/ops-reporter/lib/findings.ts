import type { OpsRequestBody } from "@saflib/ops-spec";

/** A scan report as `POST /ops/security-scans` takes it. */
export type ScanReport = OpsRequestBody["reportOpsSecurityScan"];
/** One finding in a report. */
export type ScanFinding = ScanReport["findings"][number];
/** A finding's severity. */
export type ScanSeverity = ScanFinding["severity"];
/** A report's verdict. */
export type ScanStatus = ScanReport["status"];

/** What a parser produces from a tool's output: everything but where and when. */
export type ParsedScan = Pick<ScanReport, "status" | "findings" | "summary">;

/** Severities from worst to least. */
export const SEVERITIES: readonly ScanSeverity[] = ["critical", "high", "medium", "low", "info"];

/** The most findings a report carries (the API's limit); `summary` counts them all. */
export const MAX_FINDINGS = 200;

/** Counts findings by severity. */
export function summarize(findings: ScanFinding[]): ScanReport["summary"] {
  const summary = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const f of findings) summary[f.severity]++;
  return summary;
}

/**
 * Builds a parsed scan from all of a tool's findings: counts them all, then
 * keeps the worst `MAX_FINDINGS` (stable within a severity).
 */
export function toParsedScan(status: ScanStatus, findings: ScanFinding[]): ParsedScan {
  const rank = (s: ScanSeverity) => SEVERITIES.indexOf(s);
  const sorted = findings
    .map((f, i) => ({ f, i }))
    .sort((a, b) => rank(a.f.severity) - rank(b.f.severity) || a.i - b.i)
    .map(({ f }) => f);
  return { status, findings: sorted.slice(0, MAX_FINDINGS), summary: summarize(findings) };
}

/** Cuts a string from a tool's output to a field's limit. */
export function clip(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

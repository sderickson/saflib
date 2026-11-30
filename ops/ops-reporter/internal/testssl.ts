import { clip, toParsedScan, type ParsedScan, type ScanFinding, type ScanSeverity } from "./findings.ts";

interface TestsslEntry {
  id?: string;
  ip?: string;
  port?: string;
  severity?: string;
  finding?: string;
  cve?: string;
  cwe?: string;
}

const SEVERITY: Record<string, ScanSeverity> = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

/** `--jsonfile` is a flat list; `--jsonfile-pretty` nests the same entries under `scanResult`. */
function entries(report: unknown): TestsslEntry[] {
  if (Array.isArray(report)) return report as TestsslEntry[];
  const results = (report as { scanResult?: Record<string, unknown>[] } | null)?.scanResult;
  if (!Array.isArray(results)) throw new Error("Not a testssl.sh JSON report (expected --jsonfile output)");
  const flat: TestsslEntry[] = [];
  for (const r of results) {
    for (const value of Object.values(r)) {
      if (!Array.isArray(value)) continue;
      for (const e of value as TestsslEntry[]) {
        if (e && typeof e === "object" && "severity" in e) flat.push({ ip: String(r.ip ?? ""), port: String(r.port ?? ""), ...e });
      }
    }
  }
  return flat;
}

/**
 * Parses testssl.sh JSON (`--jsonfile` or `--jsonfile-pretty`) into findings
 * and a status: a critical or high finding fails, a medium one warns. `OK` and
 * `INFO` lines aren't findings. `WARN` lines (testssl couldn't run a check)
 * are kept as info, and a `FATAL` one throws, since the scan didn't happen.
 */
export function parseTestssl(json: string): ParsedScan {
  const list = entries(JSON.parse(json));
  const fatal = list.find((e) => e.severity === "FATAL");
  if (fatal) throw new Error(`testssl.sh couldn't scan: ${fatal.finding ?? fatal.id ?? "fatal error"}`);
  if (list.length === 0) throw new Error("testssl.sh report is empty");
  const findings: ScanFinding[] = [];
  for (const e of list) {
    const scannerProblem = e.severity === "WARN";
    const severity = scannerProblem ? "info" : SEVERITY[e.severity ?? ""];
    if (!severity) continue;
    const host = (e.ip ?? "").split("/")[0];
    const refs = [e.cve, e.cwe].filter((r) => r && r.trim()).join(" ");
    findings.push({
      severity,
      title: clip(`${scannerProblem ? "Not checked: " : ""}${e.id ?? "finding"}: ${e.finding ?? ""}`.trim(), 300),
      // `<#1>` numbers a certificate in the chain; the rule is the check.
      ...(e.id ? { rule: clip(e.id.replace(/\s*<#\d+>$/, ""), 200) } : {}),
      ...(refs ? { detail: clip(refs, 2000) } : {}),
      ...(host ? { location: clip(e.port ? `${host}:${e.port}` : host, 500) } : {}),
    });
  }
  const worst = findings.filter((f) => f.severity === "critical" || f.severity === "high").length
    ? "fail"
    : findings.some((f) => f.severity === "medium")
      ? "warn"
      : "pass";
  return toParsedScan(worst, findings);
}

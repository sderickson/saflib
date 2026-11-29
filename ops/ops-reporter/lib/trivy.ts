import { clip, toParsedScan, type ParsedScan, type ScanFinding, type ScanSeverity } from "./findings.ts";

interface TrivyVulnerability {
  VulnerabilityID?: string;
  PkgName?: string;
  InstalledVersion?: string;
  FixedVersion?: string;
  Severity?: string;
  Title?: string;
  Description?: string;
}

interface TrivyReport {
  Results?: { Target?: string; Vulnerabilities?: TrivyVulnerability[] | null }[] | null;
}

const SEVERITY: Record<string, ScanSeverity> = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

/** Options for `parseTrivy`. */
export interface ParseTrivyOptions {
  /**
   * The product's own image (default): a fixable high or critical finding
   * fails, an unfixable one warns. Off for vendor images, where high and
   * critical findings only warn.
   */
  strict?: boolean;
}

/** Parses `trivy image --format json` output into findings and a status. */
export function parseTrivy(json: string, options: ParseTrivyOptions = {}): ParsedScan {
  const strict = options.strict ?? true;
  const report = JSON.parse(json) as TrivyReport;
  if (!report || typeof report !== "object" || !("Results" in report || "SchemaVersion" in report)) {
    throw new Error("Not a Trivy JSON report (expected Results)");
  }
  const findings: ScanFinding[] = [];
  for (const result of report.Results ?? []) {
    for (const v of result.Vulnerabilities ?? []) {
      const versions = [v.InstalledVersion && `installed ${v.InstalledVersion}`, v.FixedVersion && `fixed in ${v.FixedVersion}`]
        .filter(Boolean)
        .join(", ");
      findings.push({
        severity: SEVERITY[v.Severity ?? ""] ?? "info",
        title: clip(v.Title ?? v.Description ?? v.VulnerabilityID ?? "Vulnerability", 300),
        ...(v.VulnerabilityID ? { rule: clip(v.VulnerabilityID, 200) } : {}),
        ...(versions ? { detail: clip(versions, 2000) } : {}),
        location: clip([v.PkgName, result.Target && `(${result.Target})`].filter(Boolean).join(" "), 500),
        fixable: Boolean(v.FixedVersion),
      });
    }
  }
  const serious = findings.filter((f) => f.severity === "critical" || f.severity === "high");
  const status =
    strict && serious.some((f) => f.fixable) ? "fail" : serious.length > 0 ? "warn" : "pass";
  return toParsedScan(status, findings);
}

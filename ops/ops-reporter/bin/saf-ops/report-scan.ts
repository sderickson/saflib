import type { Command } from "commander";
import { readFile } from "node:fs/promises";
import { parseTrivy } from "#internal/trivy.ts";
import { parseNmap } from "#internal/nmap.ts";
import { parseZap } from "#internal/zap.ts";
import { parseTestssl } from "#internal/testssl.ts";
import { parsePlaywright } from "#internal/playwright.ts";
import { postReport } from "#internal/post-report.ts";
import type { ParsedScan, ScanReport } from "#internal/findings.ts";

/** The tools `report-scan` parses (`canary` is a Playwright JSON report). */
export const PARSED_KINDS = ["trivy", "nmap", "zap", "testssl", "canary"] as const;
type ParsedKind = (typeof PARSED_KINDS)[number];

/** `report-scan`'s options, as commander parses them. */
export interface ReportScanOptions {
  kind: string;
  target: string;
  file: string;
  /** Trivy: fail on fixable high/critical findings (default). `--no-strict` only warns. */
  strict?: boolean;
  /** nmap: comma-separated ports allowed to be open, e.g. `22,80,443,53/udp`. */
  allowedPorts?: string;
  /** zap: the product's rules file for this host (`<id>\t<IGNORE|INFO|WARN|FAIL>\t(why)` lines). */
  zapRules?: string;
  commit?: string;
  imageDigest?: string;
  /** For image scans, the image as scanned, with its tag. */
  image?: string;
  reportUrl?: string;
  /** When the scan ran (ISO 8601); defaults to now. */
  ranAt?: string;
  dryRun?: boolean;
  exitOnFail?: boolean;
}

/** Files a parser reads besides the tool's output, already loaded. */
export interface ReportScanInputs {
  /** The contents of `--zap-rules`. */
  zapRules?: string;
}

function parse(kind: ParsedKind, contents: string, options: ReportScanOptions, inputs: ReportScanInputs): ParsedScan {
  switch (kind) {
    case "trivy":
      return parseTrivy(contents, { strict: options.strict ?? true });
    case "nmap":
      if (options.allowedPorts === undefined) throw new Error("nmap needs --allowed-ports (e.g. 22,80,443)");
      return parseNmap(contents, { allowedPorts: options.allowedPorts.split(",") });
    case "zap":
      return parseZap(contents, { rules: inputs.zapRules });
    case "testssl":
      return parseTestssl(contents);
    case "canary":
      return parsePlaywright(contents);
  }
}

/** Parses the tool's output and assembles the report to post. */
export function buildReport(
  options: ReportScanOptions,
  contents: string,
  now: Date = new Date(),
  inputs: ReportScanInputs = {},
): ScanReport {
  if (!PARSED_KINDS.includes(options.kind as ParsedKind)) {
    throw new Error(`--kind must be one of ${PARSED_KINDS.join(", ")} (got "${options.kind}")`);
  }
  const ranAt = options.ranAt ? new Date(options.ranAt) : now;
  if (Number.isNaN(ranAt.getTime())) throw new Error(`--ran-at isn't a date: "${options.ranAt}"`);
  return {
    kind: options.kind as ParsedKind,
    target: options.target,
    ...parse(options.kind as ParsedKind, contents, options, inputs),
    ran_at: ranAt.toISOString(),
    ...(options.commit ? { commit: options.commit } : {}),
    ...(options.image ? { image: options.image.slice(0, 200) } : {}),
    ...(options.imageDigest ? { image_digest: options.imageDigest } : {}),
    ...(options.reportUrl ? { report_url: options.reportUrl } : {}),
  };
}

/** What `runReportScan` needs from its surroundings. */
export interface ReportScanDeps {
  env: Record<string, string | undefined>;
  readFile: (path: string) => Promise<string>;
  fetch?: typeof fetch;
  out: (line: string) => void;
}

/**
 * Builds the report and posts it (or prints it, with `--dry-run`). Returns
 * the exit code: 1 for a failed scan with `--exit-on-fail`, else 0.
 */
export async function runReportScan(options: ReportScanOptions, deps: ReportScanDeps): Promise<number> {
  const zapRules = options.zapRules ? await deps.readFile(options.zapRules) : undefined;
  const report = buildReport(options, await deps.readFile(options.file), new Date(), { zapRules });
  const s = report.summary;
  const counts = `${s.critical} critical, ${s.high} high, ${s.medium} medium, ${s.low} low, ${s.info} info`;
  if (options.dryRun) {
    deps.out(JSON.stringify(report, null, 2));
  } else {
    const url = deps.env.SAF_OPS_URL;
    const token = deps.env.SAF_OPS_TOKEN;
    if (!url || !token) throw new Error("Set SAF_OPS_URL (the API origin) and SAF_OPS_TOKEN (a token with ops:report)");
    const scan = await postReport(report, { url, token, fetch: deps.fetch });
    deps.out(`${report.kind} ${report.target}: ${report.status} (${counts}), reported as ${scan.id}`);
  }
  return options.exitOnFail && report.status === "fail" ? 1 : 0;
}

export const addReportScanCommand = (program: Command) => {
  program
    .command("report-scan")
    .description(
      "Parse a security tool's output and report it to the ops API (SAF_OPS_URL, with SAF_OPS_TOKEN holding ops:report).",
    )
    .requiredOption("--kind <kind>", `The tool: ${PARSED_KINDS.join(", ")}`)
    .requiredOption("--target <target>", "What was scanned: an image, a host or a VM")
    .requiredOption(
      "--file <path>",
      "The tool's output (trivy: --format json; nmap: -oX; zap: -J; testssl: --jsonfile; canary: Playwright --reporter=json)",
    )
    .option("--no-strict", "trivy: only warn on high/critical findings (for vendor images)")
    .option("--allowed-ports <ports>", "nmap: ports allowed to be open, e.g. 22,80,443,53/udp")
    .option("--zap-rules <path>", "zap: the host's rules file (the one passed to zap-baseline.py -c)")
    .option("--commit <sha>", "The commit the scanned build came from")
    .option("--image <ref>", "For image scans, the image as scanned, with its tag")
    .option("--image-digest <digest>", "The scanned image's digest")
    .option("--report-url <url>", "A link to the full report")
    .option("--ran-at <iso>", "When the scan ran (default: now)")
    .option("--dry-run", "Print the report instead of posting it")
    .option("--exit-on-fail", "Exit 1 when the scan's status is fail (after reporting it)")
    .action(async (options: ReportScanOptions) => {
      try {
        process.exitCode = await runReportScan(options, {
          env: process.env,
          readFile: (p) => readFile(p, "utf-8"),
          out: (line) => console.log(line),
        });
      } catch (e) {
        // A runner's log should show what went wrong, not a stack trace.
        console.error(`saf-ops report-scan: ${e instanceof Error ? e.message : String(e)}`);
        process.exitCode = 1;
      }
    });
};

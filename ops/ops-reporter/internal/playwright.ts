import { clip, toParsedScan, type ParsedScan, type ScanFinding } from "./findings.ts";

interface PlaywrightTest {
  status?: "expected" | "unexpected" | "flaky" | "skipped";
  results?: { status?: string; error?: { message?: string } }[];
}

interface PlaywrightSpec {
  title?: string;
  file?: string;
  line?: number;
  tests?: PlaywrightTest[];
}

interface PlaywrightSuite {
  title?: string;
  file?: string;
  specs?: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
}

interface PlaywrightReport {
  suites?: PlaywrightSuite[];
  errors?: { message?: string }[];
  stats?: { expected?: number; unexpected?: number; flaky?: number; skipped?: number };
}

// eslint-disable-next-line no-control-regex
const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, "");

/**
 * Parses a Playwright JSON report (`--reporter=json`), such as the production
 * canary's, into findings and a status: a failed test is a high finding and
 * fails the run, a flaky one (passed on retry) is low and warns. A run with
 * top-level errors fails, and one where no test ran warns, since it checked
 * nothing.
 */
export function parsePlaywright(json: string): ParsedScan {
  const report = JSON.parse(json) as PlaywrightReport;
  if (!report || typeof report !== "object" || !Array.isArray(report.suites)) {
    throw new Error("Not a Playwright JSON report (expected suites)");
  }
  const findings: ScanFinding[] = [];
  let ran = 0;
  const walk = (suite: PlaywrightSuite, path: string[]) => {
    // The top-level suite is the file; its title is the file name.
    const here = suite.title && suite.title !== suite.file ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        if (t.status !== "skipped") ran++;
        if (t.status !== "unexpected" && t.status !== "flaky") continue;
        const name = [...here, spec.title ?? "test"].join(" › ");
        const error = t.results?.find((r) => r.error?.message)?.error?.message;
        const file = spec.file ?? suite.file;
        findings.push({
          severity: t.status === "unexpected" ? "high" : "low",
          title: clip(t.status === "flaky" ? `Flaky: ${name}` : name, 300),
          rule: clip(name, 200),
          ...(error ? { detail: clip(stripAnsi(error), 2000) } : {}),
          ...(file ? { location: clip(spec.line ? `${file}:${spec.line}` : file, 500) } : {}),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, here);
  };
  for (const suite of report.suites) walk(suite, []);
  for (const e of report.errors ?? []) {
    findings.push({ severity: "high", title: "The test run itself failed", rule: "run-error", detail: clip(stripAnsi(e.message ?? ""), 2000) });
  }
  if (ran === 0 && !report.errors?.length) {
    findings.push({ severity: "medium", title: "No test ran", rule: "no-tests" });
  }
  const status = findings.some((f) => f.severity === "high") ? "fail" : findings.length ? "warn" : "pass";
  return toParsedScan(status, findings);
}

import type { Command } from "commander";
import { spawn } from "node:child_process";
import { access, chmod, copyFile, mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { parseScanConfig, type ScanReportTarget } from "#internal/scan-config.ts";
import { planScans, type Exec, type ScanJob, type ScanToolDeps } from "#internal/scan-tools.ts";
import { postReport } from "#internal/post-report.ts";
import { buildReport } from "./report-scan.ts";

const KINDS: ScanJob["kind"][] = ["zap", "testssl", "nmap", "trivy", "canary"];

/** `run-scans`'s options, as commander parses them. */
export interface RunScansOptions {
  config: string;
  /** Comma-separated kinds to run, e.g. `canary` for the daily job. */
  only?: string;
  /** Where the tools write their reports (default `./scan-reports`). */
  out?: string;
  commit?: string;
  dryRun?: boolean;
  exitOnFail?: boolean;
}

/** What `runRunScans` needs from its surroundings. */
export interface RunScansDeps extends ScanToolDeps {
  makeOutDir: (dir: string) => Promise<void>;
  fetch?: typeof fetch;
  out: (line: string) => void;
  now?: () => Date;
}

/**
 * Runs every scan the config lists, one at a time, and reports each to every
 * target (or prints it, with `--dry-run`). One scan failing to run doesn't
 * stop the others. Returns the exit code: 1 if any scan couldn't run or be
 * reported, or (with `--exit-on-fail`) if any failed; else 0.
 */
export async function runRunScans(options: RunScansOptions, deps: RunScansDeps): Promise<number> {
  const configPath = path.resolve(options.config);
  const config = parseScanConfig(await deps.readFile(configPath), configPath);
  const only = options.only?.split(",").map((k) => k.trim());
  const bad = only?.filter((k) => !KINDS.includes(k as ScanJob["kind"]));
  if (bad?.length) throw new Error(`--only takes ${KINDS.join(", ")} (got ${bad.join(", ")})`);

  const targets: (ScanReportTarget & { token: string })[] = [];
  if (!options.dryRun) {
    const listed = config.report ?? [{ url: deps.env.SAF_OPS_URL ?? "", tokenEnv: "SAF_OPS_TOKEN" }];
    for (const t of listed) {
      const token = deps.env[t.tokenEnv];
      if (!t.url) throw new Error("Set SAF_OPS_URL (the API origin), or list report targets in the config");
      if (!token) throw new Error(`Set ${t.tokenEnv} (a token with ops:report for ${t.url})`);
      targets.push({ ...t, token });
    }
  }

  const outDir = path.resolve(options.out ?? "scan-reports");
  await deps.makeOutDir(outDir);
  const jobs = await planScans(config, outDir, deps, only as ScanJob["kind"][] | undefined);
  if (jobs.length === 0) deps.out("No scans to run: the config lists none (of these kinds).");

  let broken = 0;
  let failed = 0;
  for (const job of jobs) {
    const label = `${job.kind} ${job.target}`;
    deps.out(`${label}: running…`);
    try {
      const output = await job.run();
      const report = buildReport(
        {
          kind: job.kind,
          target: job.target,
          file: output.file,
          strict: output.strict,
          allowedPorts: output.allowedPorts,
          image: output.image,
          imageDigest: output.imageDigest,
          commit: options.commit,
        },
        await deps.readFile(output.file),
        deps.now?.() ?? new Date(),
        { zapRules: output.zapRules ? await deps.readFile(output.zapRules) : undefined },
      );
      if (report.status === "fail") failed++;
      const s = report.summary;
      const counts = `${s.critical} critical, ${s.high} high, ${s.medium} medium, ${s.low} low`;
      if (options.dryRun) {
        deps.out(`${label}: ${report.status} (${counts}), not reported (dry run)`);
        continue;
      }
      for (const t of targets) {
        try {
          await postReport(report, { url: t.url, token: t.token, fetch: deps.fetch });
        } catch (e) {
          broken++;
          deps.out(`${label}: couldn't report to ${t.url}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      deps.out(`${label}: ${report.status} (${counts})`);
    } catch (e) {
      broken++;
      deps.out(`${label}: couldn't run: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  deps.out(`${jobs.length} scans, ${failed} failed, ${broken} problems running or reporting`);
  return broken > 0 || (options.exitOnFail && failed > 0) ? 1 : 0;
}

/** Runs a command, collecting its output, inheriting the environment plus `env`. */
export const execCommand: Exec = (command, args, options = {}) =>
  new Promise((resolve) => {
    const child = spawn(command, args, { cwd: options.cwd, env: { ...process.env, ...options.env } });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (e) => resolve({ code: 127, stdout, stderr: stderr + e.message }));
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });

export const addRunScansCommand = (program: Command) => {
  program
    .command("run-scans")
    .description(
      "Run every security scan a scans.json lists (ZAP, testssl, nmap and Trivy in Docker; the canary through Playwright) and report each to the ops API.",
    )
    .requiredOption("--config <path>", "The scans.json (a product's security/scans.json, or the platform's)")
    .option("--only <kinds>", "Run only these kinds, e.g. canary or zap,trivy")
    .option("--out <dir>", "Where the tools write their reports (default ./scan-reports)")
    .option("--commit <sha>", "The commit being scanned, recorded with each report")
    .option("--dry-run", "Run the scans but print results instead of reporting them")
    .option("--exit-on-fail", "Exit 1 when any scan fails (problems running or reporting always do)")
    .action(async (options: RunScansOptions) => {
      try {
        process.exitCode = await runRunScans(options, {
          exec: execCommand,
          env: process.env,
          readFile: (p) => readFile(p, "utf-8"),
          remove: (p) => rm(p, { force: true }),
          exists: (p) =>
            access(p).then(
              () => true,
              () => false,
            ),
          copyFile: (from, to) => copyFile(from, to),
          // The tools' containers run as other users, so they need to write here.
          makeOutDir: async (dir) => {
            await mkdir(dir, { recursive: true });
            await chmod(dir, 0o777);
          },
          out: (line) => console.log(line),
        });
      } catch (e) {
        console.error(`saf-ops run-scans: ${e instanceof Error ? e.message : String(e)}`);
        process.exitCode = 1;
      }
    });
};

#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

/**
 * `saf-verify`: what CI and land check, run on the developer's (or agent's)
 * machine and scoped to what changed, so a failure shows up within a minute
 * of the change instead of a publish-and-land cycle later. Run from a repo
 * root; a product also verifies its submodules that have changes.
 *
 * - default: tsconfig references, package boundaries, typecheck, the branch
 *   review's doc and layer checks, static checks on added test lines, layout
 *   (fit) tests when files were added or moved, tests affected by the
 *   change, and changed test files run together in one shuffled worker.
 * - `--docs`: first regenerate the reference docs of packages whose code
 *   changed since the last pass: committed when the code is, staged beside it
 *   when it isn't (see `reference-docs.ts`; never in CI). Off by default: the
 *   docs site generates them when it publishes.
 * - `--full`: every test suite instead of the affected ones (what land runs).
 * - `--hook`: as a Claude Code Stop hook. Quiet when nothing changed since
 *   the last pass; on failure prints the report and exits 2, so the agent
 *   keeps working. Never blocks twice in a row (`stop_hook_active`).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { forkPoint } from "@saflib/git/commits/fork-point";
import { defaultBranch } from "@saflib/git/refs/default-branch";
import { addedLines, changedFiles, isClean, workingTreeFingerprint } from "@saflib/git/working-tree/changes";
import { repoRootFor } from "@saflib/git/working-tree/repo-root";
import { listSubmodules, superprojectRoot } from "@saflib/git/working-tree/submodules";
import { listTree } from "@saflib/git/objects/list-tree";
import { readBlob } from "@saflib/git/objects/read-blob";
import { listWorkingTreeFiles } from "@saflib/git/working-tree/list-working-tree-files";
import { affectedSources, installedChanged } from "./affected-tests.ts";
import { must } from "./must.ts";
import { planChecks, type Check } from "./plan.ts";
import { readLastPass, testsSince, writeLastPass, writeNote, type LastPass } from "./state.ts";
import { readSessionState, turnEdited, writeSessionState, type HookInput } from "./session.ts";
import { describeRefreshes, refreshReferenceDocs, type DocsRefresh } from "./reference-docs.ts";
import { checkTestHygiene, configSharesWorkers, isTestFile, type HygieneFinding } from "./test-hygiene.ts";

interface Options {
  full?: boolean;
  base?: string;
  hook?: boolean;
  submodules: boolean;
  flakeRuns: string;
  docs?: boolean;
  submoduleTests: string;
}

interface RepoPlan {
  root: string;
  label: string;
  checks: Check[];
  hygiene: HygieneFinding[];
  /** Reference docs regenerated before the checks. */
  docs?: DocsRefresh[];
  /** Only the workspace checks ran: no note or pass is recorded for the repo. */
  workspaceOnly?: boolean;
}

interface Outcome {
  check: Check;
  ok: boolean;
  seconds: number;
  output: string;
}

const OUTPUT_TAIL_LINES = 80;
const LOCKFILE = "package-lock.json";

function readText(file: string): string | null {
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

/** A file's text at a commit; null when it isn't there. */
function fileAt(root: string, commit: string, file: string): string | null {
  const entry = must(listTree(root, commit, file))[0];
  return entry ? must(readBlob(root, entry.blobHash)) : null;
}

function readJson(file: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/** Test files beside each changed one (a few per directory), to share the flake runs' worker. */
function companions(root: string, changed: string[]): string[] {
  const out = new Set<string>();
  const changedSet = new Set(changed);
  for (const dir of new Set(changed.map((f) => path.dirname(f)))) {
    const abs = path.join(root, dir);
    if (!existsSync(abs)) continue;
    readdirSync(abs)
      .map((name) => path.join(dir, name))
      .filter((f) => isTestFile(f) && !changedSet.has(f))
      .slice(0, 3)
      .forEach((f) => out.add(f));
  }
  return [...out];
}

/**
 * `sessionSnapshot`: in hook mode, the repo's state at the session's last
 * stop; tests and docs are then scoped to what changed since.
 */
function planRepo(root: string, label: string, opts: Options, workspaceChecks: boolean, workspaceOnly = false, sessionSnapshot?: string): RepoPlan | null {
  const baseBranch = opts.base ?? defaultBranch(root);
  const base = forkPoint(root, baseBranch, "HEAD").result ?? null;
  if (!base && !workspaceOnly) {
    process.stderr.write(`⚠ ${label}: not verified, since it has no ${baseBranch} branch to compare with\n`);
    return null;
  }
  if (workspaceOnly || !base) {
    const pkg = readJson(path.join(root, "package.json"));
    const checks = planChecks({
      root, label, workspaceChecks: true, workspaceOnly: true, boundaries: !!pkg.safImports, full: false, base: base ?? "HEAD", affectedSources: [],
      branchChanges: [], recentChanges: [], scripts: (pkg.scripts as Record<string, string> | undefined) ?? {},
      fitTests: [], flakeRuns: 0, flakeCompanions: [],
    });
    return { root, label, checks, hygiene: [], workspaceOnly: true };
  }
  const branchChanges = must(changedFiles(root, base));
  if (!branchChanges.length && (!opts.full || label !== ".")) return null;
  const last = opts.full ? null : sessionSnapshot ? ({ snapshot: sessionSnapshot } as LastPass) : readLastPass(root);
  const since = testsSince(root, last, base);
  const recentChanges = since === base ? branchChanges : must(changedFiles(root, since));
  // Regenerate docs first, so the branch review sees them (never in CI). The
  // Stop hook only stages them: it runs in every session, which shouldn't
  // commit on another's behalf.
  const docs = opts.docs && !process.env.CI ? refreshReferenceDocs(root, recentChanges, { quiet: !!opts.hook, commit: !opts.hook }) : [];
  const pkg = readJson(path.join(root, "package.json"));
  const fit = ((pkg.safVerify as { fit?: string[] } | undefined)?.fit ?? []).filter((f) => existsSync(path.join(root, f)));
  const changedTests = recentChanges.filter((f) => f.status !== "D" && isTestFile(f.path)).map((f) => f.path);

  const configs = ["vitest.config.ts", "vitest.config.js", "vitest.config.mts"].map((f) => path.join(root, f)).filter(existsSync);
  const sharedWorkers = configs.some((c) => configSharesWorkers(readFileSync(c, "utf8")));
  const hygiene = branchChanges
    .filter((f) => f.status !== "D" && isTestFile(f.path) && existsSync(path.join(root, f.path)))
    .flatMap((f) =>
      checkTestHygiene({
        file: label === "." ? f.path : `${label}/${f.path}`,
        added: must(addedLines(root, base, f)),
        sharedWorkers,
      }),
    );

  const checks = planChecks({
    root,
    label,
    workspaceChecks,
    boundaries: !!pkg.safImports,
    full: !!opts.full,
    affectedTestsOnly: label !== "." && opts.submoduleTests === "affected",
    base,
    affectedSources: affectedSources({
      changed: recentChanges.flatMap((f) => (f.from ? [f.from, f.path] : [f.path])),
      tracked: must(listWorkingTreeFiles(root, [])),
      installedChanged: recentChanges.some((f) => f.path === LOCKFILE) && installedChanged(fileAt(root, since, LOCKFILE), readText(path.join(root, LOCKFILE))),
    }),
    branchChanges,
    recentChanges,
    scripts: (pkg.scripts as Record<string, string> | undefined) ?? {},
    fitTests: fit,
    // One shuffled run per turn in the hook; the full count on request (and in land).
    flakeRuns: opts.hook ? Math.min(1, Number(opts.flakeRuns)) : Number(opts.flakeRuns),
    flakeCompanions: companions(root, changedTests),
    flakeSeed: Math.floor(Math.random() * 1_000_000),
  });
  return { root, label, checks, hygiene, docs };
}

function run(check: Check, quiet: boolean): Outcome {
  if (!quiet) process.stderr.write(`… ${check.name}\n`);
  const started = Date.now();
  const r = spawnSync(check.command, { cwd: check.cwd, shell: true, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, FORCE_COLOR: "0" } });
  return { check, ok: r.status === 0, seconds: Math.round((Date.now() - started) / 1000), output: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

function tail(text: string, lines: number): string {
  const all = text.trimEnd().split("\n");
  return (all.length > lines ? [`… (${all.length - lines} lines above)`, ...all.slice(-lines)] : all).join("\n");
}

/** The report: one line per check, then each failure's command, output and fix. */
function report(plans: RepoPlan[], outcomes: Outcome[]): string {
  const lines: string[] = plans.flatMap((p) => describeRefreshes(p.label, p.docs ?? []));
  const hygiene = plans.flatMap((p) => p.hygiene);
  lines.push(`${hygiene.length ? "✗" : "✓"} test hygiene (added lines in test files)`);
  for (const o of outcomes) lines.push(`${o.ok ? "✓" : "✗"} ${o.check.name} (${o.seconds}s)`);
  if (hygiene.length) {
    lines.push("", "── test hygiene", ...hygiene.map((h) => `${h.file}:${h.line}: ${h.message}`), "Intended? End the line with `// saf-verify-ok: <reason>`.");
  }
  for (const p of plans) for (const d of (p.docs ?? []).filter((x) => x.outcome === "failed")) {
    lines.push("", `── reference docs: ${p.label === "." ? d.dir : `${p.label}/${d.dir}`}`, tail(d.output ?? "", OUTPUT_TAIL_LINES));
  }
  for (const o of outcomes.filter((x) => !x.ok)) {
    lines.push("", `── ${o.check.name}`, `$ (cd ${path.relative(process.cwd(), o.check.cwd) || "."} && ${o.check.command})`, tail(o.output, OUTPUT_TAIL_LINES));
    if (o.check.hint) lines.push(`fix: ${o.check.hint}`);
  }
  const docFailures = plans.flatMap((p) => (p.docs ?? []).filter((d) => d.outcome === "failed")).length;
  const failed = outcomes.filter((o) => !o.ok).length + (hygiene.length ? 1 : 0) + docFailures;
  lines.push("", failed ? `saf-verify: ${failed} check(s) failed.` : "saf-verify: all checks passed.");
  return lines.join("\n");
}

function readHookInput(): HookInput {
  try {
    const text = readFileSync(0, "utf8");
    return text.trim() ? (JSON.parse(text) as HookInput) : {};
  } catch {
    return {};
  }
}

function main(opts: Options): number {
  const input: HookInput = opts.hook ? readHookInput() : {};
  if (input.stop_hook_active) return 0;
  // A submodule checked out inside a product is verified from the product,
  // whose workspace checks (and boundary baseline) cover it.
  const here = must(repoRootFor(process.cwd()));
  const top = superprojectRoot(here).result ?? here;
  const repos = [{ root: top, label: ".", workspace: true }];
  if (opts.submodules) for (const sub of listSubmodules(top)) repos.push({ root: path.join(top, sub), label: sub, workspace: false });

  const tier = opts.full ? "full" : "fast";
  const fingerprint = new Map(repos.map((r) => [r.root, must(workingTreeFingerprint(r.root))]));

  // The Stop hook checks only what changed during the turn: since this
  // session's last stop. A session's first stop with no file edits (a
  // read-only session) just records where it started.
  const sessionId = opts.hook ? input.session_id : undefined;
  const session = sessionId ? readSessionState(top, sessionId) : null;
  const remember = () => {
    if (sessionId) writeSessionState(top, sessionId, repos.map((r) => ({ root: r.root, fingerprint: must(workingTreeFingerprint(r.root)) })));
  };
  if (sessionId && !session && !turnEdited(input.transcript_path)) {
    remember();
    return 0;
  }
  if (session && repos.every((r) => session[r.root]?.fingerprint === fingerprint.get(r.root))) return 0;

  // Skip repos whose tree hasn't changed since they last passed (or, in the hook, since the session's last stop).
  const todo = repos.filter(
    (r) => opts.full || (session ? session[r.root]?.fingerprint : readLastPass(r.root)?.fingerprint) !== fingerprint.get(r.root),
  );
  const plans = todo
    .map((r) => planRepo(r.root, r.label, opts, r.workspace, false, session?.[r.root]?.snapshot))
    .filter((p): p is RepoPlan => !!p);
  // The top repo's workspace checks cover its submodules: run them when only a submodule changed.
  if (plans.length && !plans.some((p) => p.root === top)) plans.unshift(planRepo(top, ".", opts, true, true)!);
  const checks = plans.flatMap((p) => p.checks);
  if (!checks.length && !plans.some((p) => p.hygiene.length > 0)) {
    if (!opts.hook) console.log("saf-verify: nothing changed since the last pass.");
    if (!session) for (const r of todo) writeLastPass(r.root, { fingerprint: must(workingTreeFingerprint(r.root)), tier, at: new Date().toISOString() });
    remember();
    return 0;
  }

  const outcomes = checks.map((c) => run(c, !!opts.hook));
  const text = report(plans, outcomes);
  const at = new Date().toISOString();
  for (const p of plans.filter((x) => !x.workspaceOnly)) {
    const failed = [
      ...(p.hygiene.length > 0 ? ["test hygiene"] : []),
      ...outcomes.filter((o) => !o.ok && p.checks.includes(o.check)).map((o) => o.check.name),
    ];
    if (isClean(p.root).result) writeNote(p.root, { result: failed.length ? "fail" : "pass", tier, at, failed });
    if (!failed.length) writeLastPass(p.root, { fingerprint: must(workingTreeFingerprint(p.root)), tier, at });
  }
  const ok = outcomes.every((o) => o.ok) && plans.every((p) => !p.hygiene.length && !(p.docs ?? []).some((d) => d.outcome === "failed"));
  // A failure is reported once: the next turn checks only what changes after it.
  remember();
  if (opts.hook) {
    if (ok) return 0;
    process.stderr.write(`saf-verify found problems in the change. Fix them, or say why they can't be fixed here.\n\n${text}\n`);
    return 2;
  }
  (ok ? console.log : console.error)(text);
  return ok ? 0 : 1;
}

const program = new Command()
  .name("saf-verify")
  .description("Run what CI and land check, scoped to what changed since the branch forked from the base branch")
  .option("--full", "Run every test suite instead of the tests affected by the change (what land runs)")
  .option("--base <branch>", "The branch the work forked from (default: each repo's main branch)")
  .option("--hook", "Run as a Claude Code Stop hook: quiet unless something fails, exit 2 on failure")
  .option("--no-submodules", "Don't verify submodules that have changes")
  .option("--docs", "Also regenerate reference docs for changed packages: committed after committed code, staged beside uncommitted code (they're otherwise generated when the docs site publishes)")
  .option("--flake-runs <n>", "How many shuffled single-worker runs of the changed test files (each takes a random 15 when more changed)", "3")
  .option(
    "--submodule-tests <which>",
    "With --full, a submodule's tests: all, or affected (when its own CI runs every suite)",
    "all",
  )
  .action((opts: Options) => {
    process.exitCode = main(opts);
  });

program.parse();

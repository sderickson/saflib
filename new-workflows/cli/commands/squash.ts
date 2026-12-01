import { execFileSync } from "node:child_process";
import { getByIdWorkflowRun } from "@saflib/new-workflows-db";
import type { CliContext } from "../types.ts";
import { readRunPointer } from "../run-pointer.ts";
import { cliCwd } from "../cli-cwd.ts";

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

/**
 * The squashed commit's subject: the workflow id and its short args (a
 * `prompt` is left for the body, since it's usually a sentence).
 */
export function squashSubject(workflowRef: string, input: Record<string, unknown>): string {
  const args = Object.entries(input)
    .filter(([key, value]) => key !== "prompt" && value !== undefined && value !== false)
    .map(([key, value]) => (value === true ? `--${key}` : `--${key}=${String(value)}`));
  return [workflowRef, ...args].join(" ");
}

/**
 * Registers `saf-workflow squash`: folds a finished run's step commits into
 * one. The engine commits after every step (retry, revert and
 * unexpected-file checks depend on it), which is noise in a branch's
 * history once the run is done.
 */
export function addSquashCommand(ctx: CliContext): void {
  ctx.program
    .command("squash")
    .description(
      "Fold the current run's step commits (from .saf-workflow-run.json) into one commit. " +
        "The run must be done, and HEAD must still be where it finished.",
    )
    .option("-m, --message <subject>", "Subject line for the commit (default: the workflow id and its args)")
    .action(async (options: { message?: string }) => {
      const pointer = readRunPointer(cliCwd());
      if (!pointer) {
        console.error("No run found for this directory.");
        process.exitCode = 1;
        return;
      }
      const { result: run, error } = await getByIdWorkflowRun(ctx.dbKey, { id: pointer.runId });
      if (error) {
        console.error(error.message);
        process.exitCode = 1;
        return;
      }

      const fail = (message: string) => {
        console.error(`!!! ${message}`);
        process.exitCode = 1;
      };
      if (run.status !== "done") return fail(`Run ${run.id} is ${run.status}; finish it first.`);
      if (!run.base_commit_hash) return fail(`Run ${run.id} has no base commit to squash onto.`);

      const head = git(run.cwd, ["rev-parse", "HEAD"]);
      if (run.completion_hash && head !== run.completion_hash) {
        return fail(
          `HEAD (${head.slice(0, 8)}) has moved since the run finished (${run.completion_hash.slice(0, 8)}); squash by hand.`,
        );
      }
      try {
        git(run.cwd, ["merge-base", "--is-ancestor", run.base_commit_hash, head]);
      } catch {
        return fail(`The run's base commit ${run.base_commit_hash.slice(0, 8)} isn't an ancestor of HEAD.`);
      }
      if (git(run.cwd, ["diff", "--cached", "--name-only"])) {
        return fail("There are staged changes; commit or unstage them first.");
      }

      const subjects = git(run.cwd, ["log", "--reverse", "--format=%s", `${run.base_commit_hash}..HEAD`])
        .split("\n")
        .filter(Boolean);
      if (subjects.length < 2) {
        console.log(`Nothing to squash: the run made ${subjects.length} commit(s).`);
        return;
      }

      const subject = options.message ?? squashSubject(run.workflow_ref, run.input);
      const prompt = typeof run.input.prompt === "string" ? `${run.input.prompt}\n\n` : "";
      const body = `${prompt}Squashed ${subjects.length} workflow step commits:\n${subjects.map((s) => `- ${s}`).join("\n")}`;

      git(run.cwd, ["reset", "--soft", run.base_commit_hash]);
      git(run.cwd, ["commit", "-m", subject, "-m", body]);
      console.log(`Squashed ${subjects.length} commits into ${git(run.cwd, ["rev-parse", "--short", "HEAD"])}: ${subject}`);
    });
}

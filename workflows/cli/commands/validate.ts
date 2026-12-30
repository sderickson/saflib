import { execFileSync } from "node:child_process";
import {
  checkRun,
  loadWorkflowDefinition,
} from "@saflib/workflows";
import type { CliContext } from "../types.ts";
import { parseNamedArgs } from "../args.ts";
import { cliCwd } from "../cli-cwd.ts";

function findRepoRoot(cwd: string): string {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], {
    cwd,
    encoding: "utf8",
  }).trim();
}

/**
 * Mechanical smoke test: run the same walk as `preview`, but only report
 * genuine copy/transform-file/cd failures (e.g. `validateWorkflowAreas`
 * mismatches). No file tree — exits 0 when clean, 1 when anything fails.
 */
export function addValidateCommand(ctx: CliContext): void {
  ctx.program
    .command("validate")
    .allowUnknownOption(true)
    .description(
      "Smoke-check a workflow's mechanical steps (copy/transform-file/cd) against the working tree. " +
        "Fails on template/area/path errors; ignores prompt/command/update steps.",
    )
    .argument("<id-or-path>", "Workflow id, or path to a workflow file")
    .argument("[args...]", "Named args for the workflow (--key=value)")
    .action(async (idOrPath: string, args: string[]) => {
      const invocationCwd = cliCwd();
      const repoRoot = findRepoRoot(invocationCwd);
      const definition = await loadWorkflowDefinition(idOrPath, ctx.registry, {
        cwd: invocationCwd,
      });
      const input = parseNamedArgs(args, definition.inputSchema);

      // A registered workflow id runs from the package it changes, so walk
      // from the shell cwd, as kickoff would. Plan phase files use `cd` paths
      // relative to the monorepo root (see phase-workflows.md), same as
      // dev-site preview, so those walk from the repo root.
      const isRegisteredId = ctx.registry.some((w) => w.id === idOrPath);
      const errors = await checkRun(ctx.dbKey, definition, input, {
        repoRoot,
        cwd: isRegisteredId ? invocationCwd : repoRoot,
      });

      if (errors.length === 0) {
        console.log(`OK — ${definition.id}: no mechanical failures.`);
        return;
      }

      console.error(`!!! Validate failed (${errors.length} error(s)):`);
      for (const e of errors) {
        console.error(`  ${e.kind} (${e.workflowId}, step ${e.stepIndex}): ${e.reason}`);
      }
      process.exitCode = 1;
    });
}

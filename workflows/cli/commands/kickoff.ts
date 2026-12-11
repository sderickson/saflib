import { Option } from "commander";
import {
  createRun,
  uncommittedFiles,
  type AgentCli,
  type AgentConfig,
} from "@saflib/workflows";
import type { CliContext } from "../types.ts";
import { parseNamedArgs } from "../args.ts";
import { loadWorkflowDefinition } from "@saflib/workflows";
import { runAdvanceLoop } from "../advance-loop.ts";
import { reportOutcome } from "../report-outcome.ts";
import { writeRunPointer } from "../run-pointer.ts";
import { cliCwd } from "../cli-cwd.ts";

const RUN_VALUE_TO_CLI: Record<string, AgentCli> = {
  cursor: "cursor-agent",
  claude: "claude-agent",
  mock: "mock-agent",
};

function parseAgent(run: string | undefined): AgentConfig | undefined {
  if (!run) return undefined;
  const cli = RUN_VALUE_TO_CLI[run];
  if (!cli) {
    throw new Error(
      `Unsupported --run value "${run}" (expected one of: ${Object.keys(RUN_VALUE_TO_CLI).join(", ")})`,
    );
  }
  return { cli };
}

export function addKickoffCommand(ctx: CliContext): void {
  const runOption = new Option(
    "-r, --run <mode>",
    'Directly command an agent instead of printing prompts. "cursor", "claude", or "mock".',
  );
  const skipTodosOption = new Option(
    "-s, --skip-todos",
    "Skip TODO checks in update steps.",
  );
  const allowDirtyOption = new Option(
    "--allow-dirty",
    "Start even with uncommitted changes: they'll be committed with the run's work, and a step retry discards them.",
  );

  ctx.program
    .command("kickoff")
    .allowUnknownOption(true)
    .description("Kick off a workflow. Args are named: --key=value.")
    .argument("<id-or-path>", "Workflow id, or path to a workflow file")
    .argument("[args...]", "Named args for the workflow (--key=value)")
    .addOption(runOption)
    .addOption(skipTodosOption)
    .addOption(allowDirtyOption)
    .action(
      async (
        idOrPath: string,
        args: string[],
        options: { run?: string; skipTodos?: boolean; allowDirty?: boolean },
      ) => {
        const cwd = cliCwd();
        if (!options.allowDirty) {
          const dirty = await uncommittedFiles(cwd);
          if (dirty.length > 0) {
            console.error(dirtyTreeMessage(dirty));
            process.exitCode = 1;
            return;
          }
        }
        const definition = await loadWorkflowDefinition(
          idOrPath,
          ctx.registry,
          { cwd },
        );
        const input = parseNamedArgs(args, definition.inputSchema);
        const agentConfig = parseAgent(options.run);

        const runId = await createRun(ctx.dbKey, definition, {
          input,
          cwd,
          mode: agentConfig ? "run" : "print",
          agentConfig,
          skipTodos: options.skipTodos,
        });
        writeRunPointer(cwd, { runId, idOrPath });
        console.log(`Started run ${runId} for ${definition.id}`);

        const outcome = await runAdvanceLoop(ctx.dbKey, definition, runId);
        reportOutcome(outcome);
      },
    );
}

/**
 * Why kickoff won't start on a dirty tree. A run stages the whole tree at
 * each step and commits it when done, and retrying a failed step discards
 * uncommitted changes, so work already in progress would be swept into the
 * run's commit or lost.
 */
function dirtyTreeMessage(files: string[]): string {
  const shown = files.slice(0, 20).map((file) => `  ${file}`);
  if (files.length > shown.length)
    shown.push(`  …and ${files.length - shown.length} more`);
  return [
    "Uncommitted changes in this repo:",
    ...shown,
    "",
    "A run commits everything in the tree when it finishes, and retrying a failed step discards uncommitted changes. Commit or stash these first, or pass --allow-dirty to start anyway.",
  ].join("\n");
}

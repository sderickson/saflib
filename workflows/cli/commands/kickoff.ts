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
    "Include uncommitted changes already in the tree: they're committed with the run's work, and a step retry discards them. Without it, the run leaves them alone.",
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
        const preserved = options.allowDirty ? [] : await uncommittedFiles(cwd);
        if (preserved.length > 0) console.log(preservedMessage(preserved));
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
          preservedPaths: preserved.length > 0 ? preserved : null,
        });
        writeRunPointer(cwd, { runId, idOrPath });
        console.log(`Started run ${runId} for ${definition.id}`);

        const outcome = await runAdvanceLoop(ctx.dbKey, definition, runId);
        reportOutcome(outcome);
      },
    );
}

/**
 * What kickoff leaves alone. A run stages and commits the tree, and a step
 * retry discards uncommitted changes; these files were there first, so the
 * run keeps them out of both (unstaging any that were staged).
 */
function preservedMessage(files: string[]): string {
  const shown = files.slice(0, 20).map((file) => `  ${file}`);
  if (files.length > shown.length)
    shown.push(`  …and ${files.length - shown.length} more`);
  return [
    "Leaving these uncommitted changes alone (not in the run's commit, not reverted on retry):",
    ...shown,
    "Pass --allow-dirty to include them instead.",
  ].join("\n");
}

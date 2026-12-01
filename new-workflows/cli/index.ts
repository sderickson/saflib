import { Command } from "commander";
import type { DbKey } from "@saflib/drizzle";
import type { CliContext, WorkflowPackage } from "./types.ts";
import { addListCommand } from "./commands/list.ts";
import { addKickoffCommand } from "./commands/kickoff.ts";
import { addDryRunCommand } from "./commands/dry-run.ts";
import { addRunScriptsCommand } from "./commands/run-scripts.ts";
import { addNextCommand } from "./commands/next.ts";
import { addStatusCommand } from "./commands/status.ts";
import { addGotoCommand } from "./commands/goto.ts";
import { addPreviewCommand } from "./commands/preview.ts";
import { addValidateCommand } from "./commands/validate.ts";
import { addPruneCommand } from "./commands/prune.ts";
import { addSquashCommand } from "./commands/squash.ts";

export { parseNamedArgs } from "./args.ts";
export { loadWorkflowDefinition } from "@saflib/new-workflows";
export { runAdvanceLoop } from "./advance-loop.ts";

export type { WorkflowPackage } from "./types.ts";

/**
 * Runs the `saf-workflow` CLI (kick off, advance and inspect runs) over the
 * given workflow packages, with a connected db key. This package's `bin/`
 * supplies saflib's registry.
 */
export async function runNewWorkflowCli(
  packages: WorkflowPackage[],
  dbKey: DbKey,
): Promise<void> {
  const registry = packages.flatMap((entry) => entry.workflows);
  const program = new Command()
    .name("saf-workflow")
    .description("Kick off, advance and inspect SAF workflows.");

  const ctx: CliContext = { program, registry, packages, dbKey };

  addListCommand(ctx);
  addKickoffCommand(ctx);
  addDryRunCommand(ctx);
  addRunScriptsCommand(ctx);
  addNextCommand(ctx);
  addStatusCommand(ctx);
  addGotoCommand(ctx);
  addPreviewCommand(ctx);
  addValidateCommand(ctx);
  addPruneCommand(ctx);
  addSquashCommand(ctx);

  await program.parseAsync(process.argv);
}

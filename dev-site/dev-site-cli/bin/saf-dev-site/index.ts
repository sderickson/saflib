#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import { Command } from "commander";
import { setupContext } from "@saflib/commander";
// BEGIN WORKFLOW AREA cli-imports FOR commander/add-command
import { addPrepareCommand } from "./prepare.ts";
import { addComposeCommand } from "./compose.ts";
import { addSyncNodeModulesCommand } from "./sync-node-modules.ts";
import { addVolumeCommand } from "./volume.ts";
import { addReviewCommand } from "./review/index.ts";
import { addUpCommand } from "./up.ts";
import { addDownCommand } from "./down.ts";
import { addJobCommand } from "./job.ts";
import { addRunCommand } from "./run.ts";
import { addDeployCommand } from "./deploy.ts";
// END WORKFLOW AREA

const program = new Command()
  .name("saf-dev-site")
  .description(
    "Prepare and run local dev-site docker compose stacks. Run from a product dev/ directory (e.g. my-product/dev).",
  );

// BEGIN WORKFLOW AREA cli-commands FOR commander/add-command
addPrepareCommand(program);
addSyncNodeModulesCommand(program);
addComposeCommand(program);
addVolumeCommand(program);
addReviewCommand(program);
addUpCommand(program);
addDownCommand(program);
addJobCommand(program);
addRunCommand(program);
addDeployCommand(program);
// END WORKFLOW AREA

setupContext({ serviceName: "saf-dev-site" }, () => {
  program.parseAsync(process.argv).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
});

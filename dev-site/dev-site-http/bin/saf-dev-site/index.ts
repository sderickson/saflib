#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
import { Command } from "commander";
import { setupContext } from "@saflib/commander";
import { setServiceName } from "@saflib/node";
// BEGIN WORKFLOW AREA cli-imports FOR commander/add-command
import { addScanCommand } from "./scan.ts";
import { addShowCommand } from "./show.ts";
import { addDiffCommand } from "./diff.ts";
import { addIssuesCommand } from "./issues.ts";
import { addCheckCommand } from "./check.ts";
// END WORKFLOW AREA

const program = new Command()
  .name("saf-dev-site")
  .description(
    "Static-analysis snapshots of a SAF product's git history — scan, show, diff, and list package issues.",
  );

// BEGIN WORKFLOW AREA cli-commands FOR commander/add-command
addScanCommand(program);
addShowCommand(program);
addDiffCommand(program);
addIssuesCommand(program);
addCheckCommand(program);
// END WORKFLOW AREA

// The DB layer logs through @saflib/node, which needs its own service name
// (setupContext only sets the CLI context's).
setServiceName("saf-dev-site");

setupContext(
  {
    serviceName: "saf-dev-site",
  },
  () => {
    void program.parseAsync(process.argv);
  },
);

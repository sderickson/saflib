#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
import { Command } from "commander";
import { setupContext } from "@saflib/commander";
// BEGIN WORKFLOW AREA cli-imports FOR commander/add-command

import { addReportScanCommand } from "./report-scan.ts";
import { addRunScansCommand } from "./run-scans.ts";
// END WORKFLOW AREA

const program = new Command()
  .name("saf-ops")
  .description("Report security scan results to a SAF product's ops API.");

// BEGIN WORKFLOW AREA cli-commands FOR commander/add-command

addReportScanCommand(program);
addRunScansCommand(program);
// END WORKFLOW AREA

setupContext(
  {
    serviceName: "saf-ops",
  },
  () => {
    program.parse(process.argv);
  },
);

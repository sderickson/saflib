#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { Command } from "commander";
import { setupContext } from "@saflib/commander";
import { checkInBatches, outOfDate } from "./batches.ts";
// BEGIN WORKFLOW AREA cli-imports FOR commander/add-command

// END WORKFLOW AREA

/** How far each process's heap may grow before it collects garbage in earnest. */
const HEAP_MB = 2048;

/** Runs `vue-tsc -b` from the workspace in the current folder; its output is returned, or shown as it comes. */
function vueTsc(args: string[], stdio: "pipe" | "inherit") {
  const bin = path.join(path.dirname(createRequire(path.resolve("package.json")).resolve("vue-tsc/package.json")), "bin/vue-tsc.js");
  return spawnSync(process.execPath, [`--max-old-space-size=${HEAP_MB}`, bin, "-b", ...args], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: stdio === "pipe" ? "pipe" : "inherit",
    // A larger heap set there would win over the argument.
    env: { ...process.env, NODE_OPTIONS: "" },
  });
}

const program = new Command()
  .name("saf-typecheck")
  .description(
    "Typecheck the workspace in the current folder: `vue-tsc -b`, in a fraction of the memory when there's a lot to check. One process keeps everything it has checked in memory, so many projects are done a batch at a time, each batch in a process of its own.",
  )
  .action(() => {
    const listing = vueTsc(["--dry", "--verbose", "--pretty", "false", "--locale", "en"], "pipe").stdout;
    // What they report is reported again by the last run, all together.
    const stuck = checkInBatches(outOfDate(listing), (batch) => {
      const { signal, stderr } = vueTsc(batch, "pipe");
      // tsc exits by itself however many errors it finds, so this is memory.
      if (signal && batch.length > 1) console.log(`${batch.length} projects at once needed too much memory; going on with half as many`);
      return signal && { signal, stderr };
    });
    if (stuck) {
      const { project, killed } = stuck;
      console.error(`Typechecking ${project} was killed (${killed.signal}), which usually means it ran out of memory, even by itself.\n${killed.stderr.slice(-2000)}`);
      process.exitCode = 1;
      return;
    }
    const last = vueTsc([], "inherit");
    process.exitCode = last.status ?? 1;
  });

// BEGIN WORKFLOW AREA cli-commands FOR commander/add-command

// END WORKFLOW AREA

setupContext(
  {
    serviceName: "saf-typecheck",
  },
  () => {
    program.parse(process.argv);
  },
);

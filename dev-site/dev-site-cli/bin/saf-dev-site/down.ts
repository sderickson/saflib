import type { Command } from "commander";
import { fleetComposeArgs, fleetRunner } from "../../src/fleet-compose.ts";
import { opsConnectDir } from "../../src/ops-connect.ts";
import { runnerDir, stopRunner } from "../../src/runner-process.ts";

export const addDownCommand = (program: Command) => {
  program
    .command("down")
    .description("Stop the dev site that `up` started, and any agents at work. Jobs, the site's data and your sign-ins are kept.")
    .action(async () => {
      await stopRunner();
      fleetRunner({ opsDir: opsConnectDir(), runnerDir: runnerDir() })("docker", fleetComposeArgs("down"));
    });
};

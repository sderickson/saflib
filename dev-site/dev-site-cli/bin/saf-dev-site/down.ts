import type { Command } from "commander";
import { fleetComposeArgs, fleetRunner } from "../../src/fleet-compose.ts";
import { opsConnectDir } from "../../src/ops-connect.ts";

export const addDownCommand = (program: Command) => {
  program
    .command("down")
    .description("Stop the dev site that `up` started. Its data and your sign-ins are kept.")
    .action(() => {
      fleetRunner(opsConnectDir())("docker", fleetComposeArgs("down"));
    });
};

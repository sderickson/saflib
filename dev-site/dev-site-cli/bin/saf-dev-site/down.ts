import type { Command } from "commander";
import { fleetDown } from "../../src/fleet-up.ts";

export const addDownCommand = (program: Command) => {
  program
    .command("down")
    .description("Stop the dev site that `up` started, and any agents at work. Jobs, the site's data and your sign-ins are kept.")
    .action(fleetDown);
};

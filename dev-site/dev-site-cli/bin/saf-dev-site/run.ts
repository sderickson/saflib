import type { Command } from "commander";
import { fleetComposeArgs, fleetEnv, saflibRoot } from "../../src/fleet-compose.ts";
import { fleetDown, fleetUp } from "../../src/fleet-up.ts";
import { runInForeground } from "../../src/foreground.ts";
import { showLogLine } from "../../src/log-lines.ts";
import { opsConnectDir } from "../../src/ops-connect.ts";
import { PRODUCTS_FILE } from "../../src/products.ts";
import { runnerBusy, runnerDir, runnerLog, runnerLogSize } from "../../src/runner-process.ts";

export const addRunCommand = (program: Command) => {
  program
    .command("run")
    .description(
      "Do what `up` does, then stay in the foreground, showing what the site and the agent job runner log: errors in red, and not every page load. Ctrl-C does what `down` does; with an agent at work or a branch landing, it takes a second one.",
    )
    .option("--products <file>", "The products file", PRODUCTS_FILE)
    .option("--no-build", "Use the dev-site image as it is, without rebuilding it")
    .action(async (options: { products: string; build: boolean }) => {
      const since = new Date().toISOString();
      const logged = runnerLogSize();
      await fleetUp(options);
      console.log("Ctrl-C to stop.\n");
      const ended = await runInForeground({
        // The site's own first: when that ends, there's nothing left to show.
        logs: [
          ["docker", ...fleetComposeArgs("logs"), "--since", since],
          ["tail", "-c", `+${logged + 1}`, "-F", runnerLog()],
        ],
        cwd: saflibRoot(),
        env: fleetEnv({ opsDir: opsConnectDir(), runnerDir: runnerDir() }),
        busy: runnerBusy,
        show: showLogLine,
      });
      if (ended === "stopped") return fleetDown();
      console.log("The site isn't running any more: it crashed, or was stopped or replaced from somewhere else. `run` starts it again.");
    });
};

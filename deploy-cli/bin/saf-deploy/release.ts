import type { Command } from "commander";
import { loadDeployConfig, registryImages, requireRemote, type DeployConfig } from "../../src/config.ts";
import {
  action,
  buildProductionImages,
  imageOptions,
  type ImageCommandOptions,
} from "../../src/commands.ts";
import { hasOpenConnections, openConnections } from "../../src/connection.ts";
import { describeDeployDiff, diffDeploy } from "../../src/diff.ts";
import {
  readRemoteScript,
  runRemote,
  syncAssets,
  upScript,
} from "../../src/remote.ts";

/** The exit code after a SIGTERM that came in time, as a shell has it. */
const STOPPED = 143;

export const addReleaseCommand = (program: Command) => {
  imageOptions(
    program
      .command("release")
      .description(
        "Full deploy: push images, pull them on the server, sync remote-assets, and bring the stack up. A SIGTERM stops it until it gets to syncing, with production as it was; after that it finishes.",
      )
      .option(
        "--if-changed",
        "First compare with what the server runs (see `diff`), and do nothing when it's the same",
      ),
  ).action(
    action(async (options: ImageCommandOptions & { ifChanged?: boolean }) => {
      const config = loadDeployConfig();
      // Now, while whoever started this is there to approve the key: the images take a while.
      const disconnect = hasOpenConnections() ? null : await openConnections([requireRemote(config).sshHostname]);
      try {
        await release(config, options);
      } finally {
        await disconnect?.();
      }
    }),
  );
};

async function release(config: DeployConfig, options: ImageCommandOptions & { ifChanged?: boolean }): Promise<void> {
  if (options.ifChanged) {
    const diff = await diffDeploy(config);
    for (const line of describeDeployDiff(diff)) console.log(line);
    if (!diff.changed) {
      console.log("Nothing to release.");
      return;
    }
  }
  // Until the server's files change, stopping leaves production as it was.
  let committed = false;
  process.on("SIGTERM", () => {
    if (committed) return console.log("Too late to stop: production is being changed.");
    console.log("Stopped. Production is as it was.");
    process.exit(STOPPED);
  });
  console.log("== push");
  await buildProductionImages(config, { ...options, push: true });
  const images = registryImages(config);
  if (images.length) {
    console.log("\n== pull");
    await runRemote(config, readRemoteScript("pull"), { SAF_IMAGES: images.join(" ") });
  }
  committed = true;
  console.log("\n== sync");
  await syncAssets(config);
  // Any the compose files don't name outright.
  await runRemote(config, readRemoteScript("pull"));
  console.log("\n== up");
  await runRemote(config, upScript());
}

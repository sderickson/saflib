import type { Command } from "commander";
import { loadDeployConfig } from "../../src/config.ts";
import {
  action,
  buildProductionImages,
  imageOptions,
  type ImageCommandOptions,
} from "../../src/commands.ts";
import { describeDeployDiff, diffDeploy } from "../../src/diff.ts";
import {
  readRemoteScript,
  runRemote,
  syncAssets,
  upScript,
} from "../../src/remote.ts";

export const addReleaseCommand = (program: Command) => {
  imageOptions(
    program
      .command("release")
      .description(
        "Full deploy: push images, sync remote-assets, pull images on the server, and bring the stack up.",
      )
      .option(
        "--if-changed",
        "First compare with what the server runs (see `diff`), and do nothing when it's the same",
      ),
  ).action(
    action(async (options: ImageCommandOptions & { ifChanged?: boolean }) => {
      const config = loadDeployConfig();
      if (options.ifChanged) {
        const diff = await diffDeploy(config);
        for (const line of describeDeployDiff(diff)) console.log(line);
        if (!diff.changed) {
          console.log("Nothing to release.");
          return;
        }
      }
      console.log("== push");
      await buildProductionImages(config, { ...options, push: true });
      console.log("\n== sync");
      await syncAssets(config);
      console.log("\n== pull");
      await runRemote(config, readRemoteScript("pull"));
      console.log("\n== up");
      await runRemote(config, upScript());
    }),
  );
};

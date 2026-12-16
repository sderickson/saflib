import type { Command } from "commander";
import { loadDeployConfig } from "../../src/config.ts";
import { action } from "../../src/commands.ts";
import { describeDeployDiff, diffDeploy } from "../../src/diff.ts";

export const addDiffCommand = (program: Command) => {
  program
    .command("diff")
    .description(
      "Compare this checkout with what the server runs: each image's input hash against its containers' dev.saflib.input-hash label, and remote-assets/ against the last release stamp. Builds nothing.",
    )
    .option("--exit-code", "Exit 3 when anything differs (0 when nothing does, 1 on error)")
    .action(
      action(async (options: { exitCode?: boolean }) => {
        const diff = await diffDeploy(loadDeployConfig());
        for (const line of describeDeployDiff(diff)) console.log(line);
        if (options.exitCode && diff.changed) process.exitCode = 3;
      }),
    );
};

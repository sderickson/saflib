import { writeFileSync } from "node:fs";
import path from "node:path";
import type { Command } from "commander";
import { buildMonorepoContext } from "@saflib/monorepo/workspace";
import { OS_PATCH_ARG, OS_PATCH_STAMP_FILE, osPatchValue } from "../../src/inputs.ts";

export const addOsPatchCommand = (program: Command) => {
  program
    .command("os-patch")
    .description(
      `Pick up the OS's security fixes now instead of next week: stamps ${OS_PATCH_STAMP_FILE} at the monorepo root, so the next build of each image declaring ARG ${OS_PATCH_ARG} reruns its apt-get/apk upgrade layer. Commit the file.`,
    )
    .action(() => {
      const now = new Date();
      const stamp = now.toISOString();
      const file = path.join(buildMonorepoContext().rootDir, OS_PATCH_STAMP_FILE);
      writeFileSync(file, `${stamp}\n`);
      console.log(`Wrote ${file}: ${stamp}`);
      console.log(`${OS_PATCH_ARG} is now ${osPatchValue(now, stamp)}.`);
      console.log(
        "Commit it: CI and deploys compute the same value from it, and the next build of each image that declares the arg rebuilds from its upgrade layer.",
      );
    });
};

import type { Command } from "commander";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { isDeepStrictEqual } from "util";
import path from "path";
import {
  getCombinedEnvSchema,
  getDirectEnvParents,
  getLocalEnvSchema,
  makeEnvParserSnippet,
} from "../../src/env.ts";
import {
  buildMonorepoContext,
  getCurrentPackageName,
} from "@saflib/monorepo/workspace";

export async function generateEnvFiles(packageName: string, packagePath: string) {
  const context = buildMonorepoContext();
  const localSchema = getLocalEnvSchema(packageName, context);
  const parents = getDirectEnvParents(packageName, context);
  const typeSnippet = await makeEnvParserSnippet(
    localSchema,
    packageName,
    parents,
  );
  const envTsPath = path.join(packagePath, "env.ts");
  writeFileSync(envTsPath, typeSnippet);
  return { localSchema, parents, envTsPath };
}

/**
 * Rewrites each `env.schema.combined.json` in the monorepo whose content
 * changed (the services that combine an edited package's schema), leaving
 * the rest byte for byte. Returns the paths written.
 */
async function refreshCombinedSchemas(): Promise<string[]> {
  const context = buildMonorepoContext();
  const written: string[] = [];
  for (const packageName of context.packages) {
    const file = path.join(context.monorepoPackageDirectories[packageName], "env.schema.combined.json");
    if (!existsSync(file)) continue;
    const next = await getCombinedEnvSchema(packageName);
    let current: unknown = null;
    try {
      current = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      // Unreadable: rewrite it.
    }
    if (isDeepStrictEqual(current, JSON.parse(JSON.stringify(next)))) continue;
    writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
    written.push(file);
  }
  return written;
}

export const addGenerateCommand = (program: Command) => {
  program
    .command("generate")
    .description(
      "Generate env.ts. Pass --combined to also generate env.schema.combined.json.",
    )
    .option("-c, --combined", "Whether to export the combined schema as well.")
    .option(
      "--refresh-combined",
      "Also rewrite every env.schema.combined.json in the monorepo whose content changed (the services that combine this package's schema).",
    )
    .action(async (options) => {
      const currentPackageName = getCurrentPackageName();
      await generateEnvFiles(currentPackageName, process.cwd());

      // Note: to use this with npm exec, need to include "--" prior to the "--combined" option
      if (options.combined) {
        const combinedSchema = await getCombinedEnvSchema();
        writeFileSync(
          "env.schema.combined.json",
          JSON.stringify(combinedSchema, null, 2),
        );
      }
      if (options.refreshCombined) {
        for (const file of await refreshCombinedSchemas()) console.log(`Updated ${path.relative(process.cwd(), file)}`);
      }
    });
};

import type { Command } from "commander";
import { readFileSync, writeFileSync } from "node:fs";
import { rewriteNarrativeCommits, squashByBundles, type SquashBundle, type SubmoduleMap } from "../../../src/review-squash.ts";
import { siteUrl, call, reviewOptions } from "../../../src/review-site.ts";

/** `review squash`: the branch rebuilt as one commit per bundle. */
export const addReviewSquashCommand = (review: Command) => {
  reviewOptions(
    review
      .command("squash")
      .description(
        "Rebuild the branch as one commit per narrative bundle, on a new branch (the branch itself is untouched). Bundles that can't be separated (each needs the other's changes, in either order) become one commit. The result's tree must equal the branch's. Squash a submodule first and pass its --write-map here with --submodule.",
      )
      .option("--branch <name>", "Branch to write (default <branch>-squashed)")
      .option("--narrative-out <file>", "Write the narrative with the squashed commits, to put for the new branch")
      .option("--write-map <file>", "Write the old-to-new commit map, for a superproject's --submodule")
      .option(
        "--submodule <path=map>",
        "Rewrite this submodule's pointers with the map its squash wrote (repeatable)",
        (v: string, acc: string[]) => [...acc, v],
        [] as string[],
      ),
  ).action(
    async (options: {
      url?: string;
      base?: string;
      head?: string; repo?: string;
      branch?: string;
      narrativeOut?: string;
      writeMap?: string;
      submodule: string[];
    }) => {
      const qs = new URLSearchParams();
      if (options.base) qs.set("base", options.base);
      if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
      const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
      const n = body.narrative as { branch: string; base: string; markdown: string; bundles: SquashBundle[] } | null;
      if (!n) throw new Error("No narrative for this branch yet: write one and `saf-dev-site review narrative put <file>`.");
      const submodules: Record<string, SubmoduleMap> = {};
      for (const spec of options.submodule) {
        const [p, file] = spec.split("=");
        if (!p || !file) throw new Error(`--submodule takes <path>=<map file>, not ${spec}`);
        submodules[p] = (JSON.parse(readFileSync(file, "utf8")) as { submoduleMap: SubmoduleMap }).submoduleMap;
      }
      const result = squashByBundles({
        repo: process.cwd(),
        base: options.base ?? n.base,
        head: options.head ?? "HEAD",
        bundles: n.bundles,
        branch: options.branch ?? `${n.branch}-squashed`,
        submodules,
        log: (line) => console.log(line),
      });
      console.log(`\nWrote ${result.branch} (${result.tip.slice(0, 8)}): ${result.groups.filter((g) => g.commit).length} commits for ${n.bundles.length} bundles.`);
      for (const g of result.groups) {
        console.log(`  ${g.commit ? g.commit.slice(0, 8) : "(none)  "} ${g.slugs.join(" + ")} (${g.commits.length} commits)`);
        for (const why of g.mergedBecause) console.log(`           merged: ${why}`);
      }
      for (const note of result.notes) console.log(`  Note: ${note}`);
      if (options.writeMap) writeFileSync(options.writeMap, JSON.stringify(result, null, 2));
      if (options.narrativeOut) {
        writeFileSync(options.narrativeOut, rewriteNarrativeCommits(n.markdown, result.groups));
        console.log(`Narrative for ${result.branch}: ${options.narrativeOut} (narrative put it with --head ${result.branch})`);
      }
    },
  );

};

import type { Command } from "commander";
import { readFileSync, writeFileSync } from "node:fs";
import { siteUrl, call, reviewOptions } from "../../../src/review-site.ts";

/** `review narrative put|get`: write the branch's narrative from markdown, or print it. */
export const addReviewNarrativeCommand = (review: Command) => {
  const narrative = review
    .command("narrative")
    .description(
      "The branch's review narrative: a PR-style overview, then features, fixes and refactorings that claim commits (markdown; see the dev-site docs).",
    );

  reviewOptions(narrative.command("put <file>").description("Write the narrative from a markdown file. Prints commits no bundle claims."))
    .action(async (file: string, options: { url?: string; base?: string; head?: string; repo?: string }) => {
      const markdown = readFileSync(file, "utf8");
      const body = await call(`${siteUrl(options)}/api/review/narrative`, {
        method: "PUT",
        body: JSON.stringify({ markdown, base: options.base, head: options.head, repo: options.repo }),
      });
      const n = body.narrative as { branch: string; bundles: unknown[] };
      const unassigned = body.unassigned as string[];
      console.log(`Saved the narrative for ${n.branch}: ${n.bundles.length} bundles.`);
      if (unassigned.length) console.log(`Commits in no bundle (${unassigned.length}):\n${unassigned.map((h) => `  ${h.slice(0, 8)}`).join("\n")}`);
      const stubs = (body.stubs as string[] | undefined) ?? [];
      if (stubs.length) console.log(`Bundles only Bundle: trailers name (add them to the narrative): ${stubs.join(", ")}`);
    });

  reviewOptions(narrative.command("get [file]").description("Print the narrative's markdown, or write it to a file."))
    .action(async (file: string | undefined, options: { url?: string; base?: string; head?: string; repo?: string }) => {
      const qs = new URLSearchParams();
      if (options.base) qs.set("base", options.base);
      if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
      const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
      const n = body.narrative as { markdown: string } | null;
      if (!n) {
        console.log("No narrative for this branch yet.");
        return;
      }
      if (file) writeFileSync(file, n.markdown);
      else process.stdout.write(n.markdown);
    });

};

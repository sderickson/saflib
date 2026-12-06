import type { Command } from "commander";
import { siteUrl, reviewOptions } from "../../../src/review-site.ts";

/** `review export`: the review as a PR description. */
export const addReviewExportCommand = (review: Command) => {
  reviewOptions(
    review
      .command("export")
      .description(
        "Print the review as markdown for a PR comment: the overview, then each feature with its commits (pipe to pbcopy to copy it).",
      ),
  ).action(async (options: { url?: string; base?: string; head?: string; repo?: string }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
    // The dev site renders it, so this matches the Review page's "Copy for PR".
    const res = await fetch(`${siteUrl(options)}/api/review/export?${qs}`);
    if (res.status === 404) {
      console.error("No narrative for this branch yet: write one and `saf-dev-site review narrative put <file>`.");
      process.exitCode = 1;
      return;
    }
    if (!res.ok) throw new Error(`The dev site said ${res.status}: ${await res.text()}`);
    process.stdout.write(((await res.json()) as { markdown: string }).markdown);
  });

};

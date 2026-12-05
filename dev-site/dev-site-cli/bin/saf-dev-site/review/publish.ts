import type { Command } from "commander";
import { publishReview } from "../../../src/review-publish.ts";
import { siteUrl, reviewSite, submoduleSites } from "../../../src/review-site.ts";

/** `review publish`: squash, push and open (or update) the branch's PR. */
export const addReviewPublishCommand = (review: Command) => {
  review
    .command("publish")
    .description(
      "Squash the branch by bundle (as `review squash`), push <branch>-squashed, open its PR if there's none, and keep the review in one comment on it. Rerun after changing the branch or the narrative: an unchanged squash pushes nothing, a changed one force-pushes over this clone's last push (refused if someone else pushed). With --submodule, that repo goes first and the PR links its PR.",
    )
    .option("--url <url>", "This repo's dev site (default $DEV_SITE_URL or http://localhost:3099)")
    .option(
      "--submodule <path=url>",
      "Publish this submodule first (repeatable): its path, reviewed on this repository's dev site (saflib), or path=url for its own dev site",
      (v: string, acc: string[]) => [...acc, v],
      [] as string[],
    )
    .option("--remote <name>", "Remote to push to", "origin")
    .option("--dry-run", "Squash and say what would be pushed, opened and commented; change nothing remote")
    .action(async (options: { url?: string; submodule: string[]; remote: string; dryRun?: boolean }) => {
      const submodules = submoduleSites(options.submodule, siteUrl(options));
      const results = await publishReview({
        repo: process.cwd(),
        site: reviewSite(siteUrl(options)),
        submodules,
        remote: options.remote,
        dryRun: options.dryRun,
        log: (line) => console.log(line),
      });
      console.log("");
      for (const r of results) {
        console.log(`${r.branch} ${r.tip.slice(0, 8)}: push ${r.pushed}, review comment ${r.comment}${r.pr ? `, ${r.pr.url}` : ""}`);
      }
    });

};

import type { Command } from "commander";
import { siteUrl, call, reviewOptions } from "../../../src/review-site.ts";

/** `review comments`: the reviewer's comments on the narrative's bundles. */
export const addReviewCommentsCommand = (review: Command) => {
  reviewOptions(
    review
      .command("comments")
      .description(
        "Print the reviewer's comments on the narrative's bundles, oldest first. Act on each, then delete it in the Review page (or with DELETE /api/review/comments/<id>) once it's handled.",
      ),
  ).action(async (options: { url?: string; base?: string; head?: string; repo?: string }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
    const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
    const n = body.narrative as {
      bundles: Array<{ slug: string; title: string; comments: Array<{ id: string; body: string; created_at: string }> }>;
    } | null;
    if (!n) {
      console.log("No narrative for this branch yet.");
      return;
    }
    const withComments = n.bundles.filter((b) => b.comments.length);
    if (!withComments.length) console.log("No comments.");
    for (const b of withComments) {
      console.log(`## ${b.title} {#${b.slug}}\n`);
      for (const c of b.comments) console.log(`[${c.id} · ${c.created_at}]\n${c.body}\n`);
    }
  });

};

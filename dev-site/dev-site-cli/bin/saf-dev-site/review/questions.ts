import type { Command } from "commander";
import { formatQuestions, type QuestionReport } from "../../../src/review-questions.ts";
import { siteUrl, call, reviewOptions } from "../../../src/review-site.ts";

/** `review questions`: the narrative's questions and the reviewer's answers. */
export const addReviewQuestionsCommand = (review: Command) => {
  reviewOptions(
    review
      .command("questions")
      .description(
        "Print the narrative's questions and the reviewer's answers, answered ones first. Act on each answered one, then make the chosen option current (or add a Current: line) and put the narrative again.",
      )
      .option("--open", "Leave out settled questions"),
  ).action(async (options: { url?: string; base?: string; head?: string; repo?: string; open?: boolean }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
    const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
    const n = body.narrative as { bundles: Array<{ slug: string; title: string; questions: QuestionReport[] }> } | null;
    if (!n) {
      console.log("No narrative for this branch yet.");
      return;
    }
    process.stdout.write(formatQuestions(n.bundles, { open: options.open }));
  });

};

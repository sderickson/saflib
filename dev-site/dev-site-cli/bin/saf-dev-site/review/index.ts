import type { Command } from "commander";
import { addReviewNarrativeCommand } from "./narrative.ts";
import { addReviewExportCommand } from "./export.ts";
import { addReviewQuestionsCommand } from "./questions.ts";
import { addReviewCommentsCommand } from "./comments.ts";
import { addReviewSquashCommand } from "./squash.ts";
import { addReviewPublishCommand } from "./publish.ts";
import { addReviewLandCommand } from "./land.ts";

/** `saf-dev-site review`: the dev site's branch review, one file per subcommand. */
export const addReviewCommand = (program: Command) => {
  const review = program.command("review").description("Work with the dev site's branch review.");
  addReviewNarrativeCommand(review);
  addReviewExportCommand(review);
  addReviewQuestionsCommand(review);
  addReviewCommentsCommand(review);
  addReviewSquashCommand(review);
  addReviewPublishCommand(review);
  addReviewLandCommand(review);
};

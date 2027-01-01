import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/putReviewAnswer";
import { putReviewAnswer } from "@saflib/dev-site-db/queries/review-answer/put";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { questionHash, questionView, storedNarrative } from "../../lib/review/narrative.ts";
import { requestTarget } from "../../lib/review/request-target.ts";

/** Save the reviewer's answer to one question in the branch's narrative or, with neither choice nor text, clear it. */
export const putReviewAnswerHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewAnswer"];
  const { result: stored, error } = await storedNarrative(dbKey, requestTarget(body.repo), body.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const question = stored.row?.document.bundles.find((b) => b.slug === body.bundle)?.questions?.find((q) => q.id === body.question);
  if (!question) throw createError(404, `No question "${body.question}" in bundle "${body.bundle}" on ${stored.branch}`);
  if (body.choice !== null && !question.options.some((o) => o.id === body.choice)) {
    throw createError(400, `"${body.choice}" isn't an option of "${body.question}"`, { code: "INVALID_CHOICE" });
  }
  const saved = await putReviewAnswer(dbKey, {
    branch: stored.key,
    bundle: body.bundle,
    question: body.question,
    choice: body.choice,
    text: body.text?.trim() ? body.text : null,
    question_hash: questionHash(question),
  });
  const response: ResponseBody["putReviewAnswer"][200] = { question: questionView(question, saved.result ?? undefined) };
  res.status(200).json(response);
});

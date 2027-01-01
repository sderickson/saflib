import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/putReviewAnswer";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestBase, requestTarget } from "./_target.ts";
import { answerQuestion, InvalidChoiceError, QuestionNotFoundError } from "../../lib/review/narrative.ts";

/** Save or clear the reviewer's answer to one question in the branch's narrative. */
export const putReviewAnswerHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewAnswer"];
  const target = requestTarget(body.repo);
  const { result, error } = await answerQuestion(dbKey, target, await requestBase(target, body.base, body.head), body.head || "HEAD", {
    bundle: body.bundle,
    question: body.question,
    choice: body.choice,
    text: body.text,
  });
  if (error) {
    switch (true) {
      case error instanceof QuestionNotFoundError:
        throw createError(404, error.message);
      case error instanceof InvalidChoiceError:
        throw createError(400, error.message, { code: "INVALID_CHOICE" });
      case error instanceof GitCommandError:
        throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["putReviewAnswer"][200] = { question: result };
  res.status(200).json(response);
});

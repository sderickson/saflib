import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/createReviewComment";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestTarget } from "./_target.ts";
import { addComment, BundleNotFoundError } from "../../review/narrative.ts";

/** Add the reviewer's comment on one bundle of the branch's narrative. */
export const createReviewCommentHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const body = req.body as RequestBody["createReviewComment"];
  const { result, error } = await addComment(dbKey, requestTarget(body.repo), body.base || mainRef, body.head || "HEAD", {
    bundle: body.bundle,
    body: body.body,
  });
  if (error) {
    switch (true) {
      case error instanceof BundleNotFoundError:
        throw createError(404, error.message);
      case error instanceof GitCommandError:
        throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["createReviewComment"][200] = { comment: result };
  res.status(200).json(response);
});

import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/createReviewComment";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestBase, requestTarget } from "./_target.ts";
import { addComment, BundleNotFoundError } from "../../lib/review/narrative.ts";

/** Add the reviewer's comment on one bundle of the branch's narrative. */
export const createReviewCommentHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const body = req.body as RequestBody["createReviewComment"];
  const target = requestTarget(body.repo);
  const { result, error } = await addComment(dbKey, target, await requestBase(target, body.base, body.head), body.head || "HEAD", {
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

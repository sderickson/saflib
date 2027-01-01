import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/deleteReviewComment";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestTarget } from "./_target.ts";
import { CommentNotFoundError, removeComment } from "../../lib/review/narrative.ts";

/** Delete one of the reviewer's comments on the branch's narrative. */
export const deleteReviewCommentHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["deleteReviewComment"]>;
  const { result, error } = await removeComment(dbKey, requestTarget(query.repo), mainRef, query.head || "HEAD", String(req.params.id));
  if (error) {
    switch (true) {
      case error instanceof CommentNotFoundError:
        throw createError(404, error.message);
      case error instanceof GitCommandError:
        throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["deleteReviewComment"][200] = { comment: result };
  res.status(200).json(response);
});

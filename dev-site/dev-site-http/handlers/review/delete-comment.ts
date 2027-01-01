import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/deleteReviewComment";
import { ReviewCommentNotFoundError } from "@saflib/dev-site-db/errors";
import { deleteReviewComment } from "@saflib/dev-site-db/queries/review-comment/delete";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { commentView, storedNarrative } from "../../lib/review/narrative.ts";
import { requestTarget } from "../../lib/review/request-target.ts";

/** Delete one of the reviewer's comments on the branch's narrative. */
export const deleteReviewCommentHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["deleteReviewComment"]>;
  const { result: stored, error } = await storedNarrative(dbKey, requestTarget(query.repo), query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const deleted = await deleteReviewComment(dbKey, { branch: stored.key, id: String(req.params.id) });
  if (deleted.error) {
    if (deleted.error instanceof ReviewCommentNotFoundError) throw createError(404, deleted.error.message);
    throw deleted.error satisfies never;
  }
  const response: ResponseBody["deleteReviewComment"][200] = { comment: commentView(deleted.result) };
  res.status(200).json(response);
});

import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/createReviewComment";
import { createReviewComment } from "@saflib/dev-site-db/queries/review-comment/create";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { commentView, storedNarrative } from "../../lib/review/narrative.ts";
import { requestTarget } from "../../lib/review/request-target.ts";

/** Add the reviewer's comment on one bundle of the branch's narrative. */
export const createReviewCommentHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const body = req.body as RequestBody["createReviewComment"];
  const { result: stored, error } = await storedNarrative(dbKey, requestTarget(body.repo), body.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  if (!stored.row?.document.bundles.some((b) => b.slug === body.bundle)) {
    throw createError(404, `No bundle "${body.bundle}" in the narrative on ${stored.branch}`);
  }
  const saved = await createReviewComment(dbKey, { branch: stored.key, bundle: body.bundle, body: body.body });
  const response: ResponseBody["createReviewComment"][200] = { comment: commentView(saved.result!) };
  res.status(200).json(response);
});

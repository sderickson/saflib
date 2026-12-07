import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/getBranchReview";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestTarget } from "./_target.ts";
import { getBranchReview } from "@saflib/review/branch/build-review";
import { dbFactStore } from "../../analyze-commit.ts";

export const getBranchReviewHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getBranchReview"]>;
  const { result, error } = await getBranchReview(dbFactStore(dbKey), requestTarget(query.repo), query.base || mainRef, query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const response: ResponseBody["getBranchReview"][200] = { review: result.review };
  res.status(200).json(response);
});

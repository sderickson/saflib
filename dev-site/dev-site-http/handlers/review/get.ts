import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/getBranchReview";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestBase, requestTarget } from "../../lib/review/request-target.ts";
import { getBranchReview } from "@saflib/review/branch/build-review";
import { dbFactStore } from "../../lib/fact-store.ts";

export const getBranchReviewHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getBranchReview"]>;
  const target = requestTarget(query.repo);
  const { result, error } = await getBranchReview(dbFactStore(dbKey), target, await requestBase(target, query.base, query.head), query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const response: ResponseBody["getBranchReview"][200] = { review: result.review };
  res.status(200).json(response);
});

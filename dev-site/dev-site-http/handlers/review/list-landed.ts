import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/listLandedReviews";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { savedReviews } from "../../lib/review/landed-review.ts";
import { listLandings } from "../../lib/review/landings.ts";
import { otherRepos } from "../../lib/review/review-target.ts";
import { requestTarget } from "../../lib/review/request-target.ts";

/** A repository's landed branches, newest first. Saves the review of each that has one and wasn't saved yet. */
export const listLandedReviewsHandler = createHandler(async (req, res) => {
  const context = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["listLandedReviews"]>;
  const target = requestTarget(query.repo);
  const { result, error } = listLandings(target.repo_root, query.limit ?? 30);
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const saved = await savedReviews(context.dbKey, target, result.landings);
  const response: ResponseBody["listLandedReviews"][200] = {
    landed: result.landings.map(({ merge, base, head, title, pull_request, landed_at, bundles }) => {
      const review = saved.get(merge);
      return {
        merge,
        base,
        head,
        title: review?.document.title ?? title,
        pull_request,
        landed_at,
        bundles: (review?.document.bundles ?? bundles).map((b) => ({ kind: b.kind, title: b.title })),
        saved: review !== undefined,
        questions: review?.document.bundles.reduce((n, b) => n + (b.questions?.length ?? 0), 0) ?? 0,
        comments: review?.comments.length ?? 0,
        approved_at: review?.approval?.approved_at ?? null,
      };
    }),
    more: result.more,
    repos: otherRepos(context),
  };
  res.status(200).json(response);
});

import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { reviewTarget, UnknownRepoError, type ReviewTarget } from "../../review/review-target.ts";

/** The request's review target (`repo`: a submodule's path, or the dev site's own checkout); 400 for an unknown one. */
export function requestTarget(repo: string | undefined): ReviewTarget {
  const { repo_root, product_root } = getDevSiteHttpContext();
  try {
    return reviewTarget({ repo_root, product_root }, repo);
  } catch (error) {
    if (error instanceof UnknownRepoError) throw createError(400, error.message, { code: "UNKNOWN_REPO" });
    throw error;
  }
}

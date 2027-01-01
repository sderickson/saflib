import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { defaultBase } from "../../lib/review/narrative.ts";
import { reviewTarget, UnknownRepoError, type ReviewTarget } from "../../lib/review/review-target.ts";

/** The request's review target (`repo`, see {@link reviewTarget}); 400 for an unknown one. */
export function requestTarget(repo: string | undefined): ReviewTarget {
  const { repo_root, product_root, products_dir } = getDevSiteHttpContext();
  try {
    return reviewTarget({ repo_root, product_root, products_dir }, repo);
  } catch (error) {
    if (error instanceof UnknownRepoError) throw createError(400, error.message, { code: "UNKNOWN_REPO" });
    throw error;
  }
}

/** The request's base: the one it names, or the branch's default (see {@link defaultBase}). */
export async function requestBase(target: ReviewTarget, base: string | undefined, head: string | undefined): Promise<string> {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  return base || (await defaultBase(dbKey, target, head || "HEAD", mainRef));
}

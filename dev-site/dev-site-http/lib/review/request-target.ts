import { getReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/get";
import { currentBranch } from "@saflib/git/refs/current-branch";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { narrativeKey, remoteDefaultBranch, reviewTarget, UnknownRepoError, type ReviewTarget } from "./review-target.ts";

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

/**
 * The base to review a request's branch against: the one it names, else the
 * one the branch's narrative was saved with, else the main branch. That's the
 * dev site's `mainRef` for its own repository, and the remote's default branch
 * for another, whose main branch can have another name.
 */
export async function requestBase(target: ReviewTarget, base: string | undefined, head: string | undefined): Promise<string> {
  if (base) return base;
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const branch = head && head !== "HEAD" ? head : currentBranch(target.repo_root).result;
  const stored = branch ? (await getReviewNarrative(dbKey, narrativeKey(target, branch))).result : undefined;
  return stored?.base ?? (target.repo ? remoteDefaultBranch(target.repo_root) : mainRef);
}

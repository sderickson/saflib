/**
 * Reading and writing a branch's narrative, joined with the review's
 * commits (so prefixes resolve and unassigned commits show).
 */
import type { DbKey } from "@saflib/drizzle";
import { currentBranch, GitCommandError } from "@saflib/git";
import type { ReturnsError } from "@saflib/utils";
import { getReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/get";
import { putReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/put";
import type { ReviewNarrativeEntity } from "@saflib/dev-site-db/types";
import { getBranchReview, type BuildReviewOptions, type BuiltReview } from "@saflib/review/branch/build-review";
import { dbFactStore } from "../analyze-commit.ts";
import { parseNarrative, renderNarrative, resolveBundleCommits } from "./narrative-format.ts";

export class NarrativeProblemsError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(problems.join("; "));
    this.problems = problems;
  }
}

export interface NarrativeView {
  branch: string;
  base: string;
  title: string;
  overview: string;
  bundles: ReviewNarrativeEntity["document"]["bundles"];
  markdown: string;
  updated_at: string;
}

/** The branch a narrative belongs to: the head ref, or the checked-out branch for `HEAD`. */
export function reviewBranchName(repoRoot: string, headRef: string, headHash: string): string {
  if (headRef !== "HEAD") return headRef;
  const b = currentBranch(repoRoot);
  return b.result ?? headHash;
}

function toView(row: ReviewNarrativeEntity): NarrativeView {
  return {
    branch: row.branch,
    base: row.base,
    title: row.document.title,
    overview: row.document.overview,
    bundles: row.document.bundles,
    markdown: renderNarrative(row.document),
    updated_at: row.updated_at.toISOString(),
  };
}

function unassignedOf(row: ReviewNarrativeEntity | undefined, review: BuiltReview): string[] {
  const claimed = new Set(row?.document.bundles.flatMap((b) => b.commits) ?? []);
  return review.review.commits.map((c) => c.hash).filter((h) => !claimed.has(h));
}

export async function readNarrative(
  dbKey: DbKey,
  options: BuildReviewOptions,
  baseRef: string,
  headRef: string,
): Promise<ReturnsError<{ narrative: NarrativeView | null; unassigned: string[]; review: BuiltReview }, GitCommandError>> {
  const review = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (review.error) return { error: review.error };
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const row = (await getReviewNarrative(dbKey, branch)).result;
  return { result: { narrative: row ? toView(row) : null, unassigned: unassignedOf(row, review.result), review: review.result } };
}

export async function writeNarrative(
  dbKey: DbKey,
  options: BuildReviewOptions,
  baseRef: string,
  headRef: string,
  markdown: string,
): Promise<ReturnsError<{ narrative: NarrativeView; unassigned: string[] }, GitCommandError | NarrativeProblemsError>> {
  const parsed = parseNarrative(markdown);
  if (parsed.problems.length) return { error: new NarrativeProblemsError(parsed.problems) };
  const review = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (review.error) return { error: review.error };
  const resolved = resolveBundleCommits(parsed.document, review.result.review.commits.map((c) => c.hash));
  if (resolved.problems.length) return { error: new NarrativeProblemsError(resolved.problems) };
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const saved = (await putReviewNarrative(dbKey, { branch, base: baseRef, document: resolved.document })).result!;
  return { result: { narrative: toView(saved), unassigned: resolved.unassigned } };
}

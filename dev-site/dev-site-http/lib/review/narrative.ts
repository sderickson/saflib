/**
 * Reading a branch's narrative: what's stored, and the view of it joined with
 * the review's commits (so unassigned ones show) and what the reviewer said.
 */
import type { DbKey } from "@saflib/drizzle";
import type { GitCommandError } from "@saflib/git/errors/git-command-error";
import { currentBranch } from "@saflib/git/refs/current-branch";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import type { ReturnsError } from "@saflib/utils";
import { getReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/get";
import { listReviewAnswers } from "@saflib/dev-site-db/queries/review-answer/list";
import { listReviewComments } from "@saflib/dev-site-db/queries/review-comment/list";
import type { ReviewCommentEntity } from "@saflib/dev-site-db/schemas/review-comment";
import { getReviewApproval } from "@saflib/dev-site-db/queries/review-approval/get";
import type {
  ReviewAnswerEntity,
  ReviewBundle,
  ReviewNarrativeEntity,
  ReviewQuestionDefinition,
} from "@saflib/dev-site-db/types";
import { createHash } from "node:crypto";
import { getBranchReview, type BuildReviewOptions, type BuiltReview } from "@saflib/review/branch/build-review";
import { dbFactStore } from "../fact-store.ts";
import { claimByTrailers, renderNarrative } from "./narrative-format.ts";
import { bundleTrailers } from "./bundle-trailers.ts";
import { verifyNote, type VerifyResult } from "./verify-notes.ts";
import { savedReviews } from "./landed-review.ts";
import { landingOf, type LandedBundle, type Landing } from "./landings.ts";
import { narrativeKey } from "./review-target.ts";

/** What to review: the repository, and what requests call it when it isn't the dev site's own. */
type Target = BuildReviewOptions & { repo?: string | null };

/** Where a question stands with the reviewer (see {@link questionStatus}). */
export type QuestionStatus = "unanswered" | "settled" | "waiting" | "changed";

/** A question as the review shows it: the author's definition, the reviewer's answer, and its status. */
export interface QuestionView extends ReviewQuestionDefinition {
  answer: { choice: string | null; text: string | null; answered_at: string } | null;
  status: QuestionStatus;
}

/** A reviewer's comment on a bundle. */
export interface CommentView {
  id: string;
  body: string;
  created_at: string;
}

export interface BundleView extends Omit<ReviewBundle, "kind" | "questions"> {
  /** Null only on a landed branch whose notes weren't saved. */
  kind: ReviewBundle["kind"] | null;
  questions: QuestionView[];
  comments: CommentView[];
  /** What saf-verify recorded on the bundle's last commit. */
  verify: VerifyResult | null;
}

export interface NarrativeView {
  branch: string;
  base: string;
  title: string;
  overview: string;
  bundles: BundleView[];
  markdown: string;
  updated_at: string;
  /** The full sha of the branch's head this view was built at. */
  head_sha: string;
  /** The reviewer's approval to land; it covers the branch only while its `head` is `head_sha`. */
  approval: ApprovalView | null;
  /** Set when the branch landed, so its review can't change any more. */
  landed: LandedView | null;
}

/** Where a landed branch landed, and whether its review was saved or is only what its commits say. */
export interface LandedView extends Pick<Landing, "merge" | "landed_at" | "pull_request"> {
  saved: boolean;
}

/** The reviewer's approval of a branch to land, at one head commit. */
export interface ApprovalView {
  head: string;
  approved_at: string;
}

async function approvalFor(dbKey: DbKey, key: string): Promise<ApprovalView | null> {
  const row = (await getReviewApproval(dbKey, key)).result;
  return row ? { head: row.head, approved_at: row.approved_at.toISOString() } : null;
}

/** Fingerprint of a question as the author wrote it, so a later edit shows against an earlier answer. */
export function questionHash(q: ReviewQuestionDefinition): string {
  const shape = { prompt: q.prompt, context: q.context, options: q.options, current_text: q.current_text };
  return createHash("sha256").update(JSON.stringify(shape)).digest("hex").slice(0, 16);
}

/**
 * unanswered: no answer. settled: the reviewer chose the current option, or
 * answered a free-form question the author has since settled (`Current:`)
 * and saw that. changed: the author changed the question after the answer,
 * so the reviewer should look again. waiting: answered, for the author to act on.
 */
export function questionStatus(q: ReviewQuestionDefinition, answer: ReviewAnswerEntity | undefined): QuestionStatus {
  if (!answer) return "unanswered";
  if (q.options.length && answer.choice !== null && q.options.find((o) => o.current)?.id === answer.choice) return "settled";
  if (answer.question_hash !== questionHash(q)) return "changed";
  if (!q.options.length && q.current_text) return "settled";
  return "waiting";
}

/** A question with the reviewer's answer to it. */
export function questionView(q: ReviewQuestionDefinition, answer: ReviewAnswerEntity | undefined): QuestionView {
  return {
    ...q,
    answer: answer ? { choice: answer.choice, text: answer.text, answered_at: answer.answered_at.toISOString() } : null,
    status: questionStatus(q, answer),
  };
}

/** The branch a narrative belongs to: the head ref, or the checked-out branch for `HEAD`. */
function reviewBranchName(repoRoot: string, headRef: string, headHash: string): string {
  if (headRef !== "HEAD") return headRef;
  const b = currentBranch(repoRoot);
  return b.result ?? headHash;
}

const answerKey = (bundle: string, question: string) => `${bundle}\u0000${question}`;

/** A comment as the API gives it. */
export const commentView = (c: ReviewCommentEntity): CommentView => ({ id: c.id, body: c.body, created_at: c.created_at.toISOString() });

/** The notes a view is made from: a stored narrative, or what a landed branch's commits say. */
interface NotesRow extends Pick<ReviewNarrativeEntity, "base" | "updated_at"> {
  document: { title: string; overview: string; bundles: Array<ReviewBundle | LandedBundle> };
}

function toView(
  row: NotesRow,
  answers: ReviewAnswerEntity[],
  comments: ReviewCommentEntity[],
  branch: string,
  repoRoot: string,
  standing: Pick<NarrativeView, "head_sha" | "approval"> & { landed?: LandedView },
): NarrativeView {
  const byKey = new Map(answers.map((a) => [answerKey(a.bundle, a.question), a]));
  const lastCommitVerify = (commits: string[]) => (commits.length ? verifyNote(repoRoot, commits.at(-1)!) : null);
  return {
    branch,
    base: row.base,
    title: row.document.title,
    overview: row.document.overview,
    bundles: row.document.bundles.map((b) => ({
      ...b,
      questions: (("questions" in b && b.questions) || []).map((q) => questionView(q, byKey.get(answerKey(b.slug, q.id)))),
      comments: comments.filter((c) => c.bundle === b.slug).map(commentView),
      verify: lastCommitVerify(b.commits),
    })),
    markdown: renderNarrative(row.document),
    updated_at: row.updated_at.toISOString(),
    landed: null,
    ...standing,
  };
}

/** The review of a branch that landed: as it was saved, else what its commits say. */
async function landedView(dbKey: DbKey, options: Target, landing: Landing): Promise<NarrativeView> {
  const saved = (await savedReviews(dbKey, options, [landing])).get(landing.merge);
  const { merge, head, landed_at, pull_request } = landing;
  const answers = (saved?.answers ?? []).map((a) => ({ ...a, branch: saved!.branch, answered_at: new Date(a.answered_at) }));
  const comments = (saved?.comments ?? []).map((c) => ({ ...c, branch: saved!.branch, created_at: new Date(c.created_at) }));
  const row = { base: landing.base, updated_at: saved?.saved_at ?? new Date(landed_at), document: saved?.document ?? landing };
  return toView(row, answers, comments, saved?.branch ?? head, options.repo_root, {
    head_sha: head,
    approval: saved?.approval ?? null,
    landed: { merge, landed_at, pull_request, saved: saved !== undefined },
  });
}

async function answersFor(dbKey: DbKey, branch: string): Promise<ReviewAnswerEntity[]> {
  return (await listReviewAnswers(dbKey, { branch })).result ?? [];
}

async function commentsFor(dbKey: DbKey, branch: string): Promise<ReviewCommentEntity[]> {
  return (await listReviewComments(dbKey, { branch })).result ?? [];
}

function unassignedOf(notes: { bundles: { commits: string[] }[] } | undefined, review: BuiltReview): string[] {
  const claimed = new Set(notes?.bundles.flatMap((b) => b.commits) ?? []);
  return review.review.commits.map((c) => c.hash).filter((h) => !claimed.has(h));
}

/** The stored narrative with the commits that claim bundles by `Bundle:` trailer added (see {@link claimByTrailers}). */
function withTrailerClaims(row: ReviewNarrativeEntity, options: Target, review: BuiltReview): { row: ReviewNarrativeEntity; stubs: string[] } {
  const { base, head, commits } = review.review;
  const claimed = claimByTrailers(row.document, commits.map((c) => c.hash), bundleTrailers(options.repo_root, base.hash, head.hash));
  return { row: { ...row, document: claimed.document }, stubs: claimed.stubs };
}

/** The branch's narrative, with what the reviewer said, and the review it's about. A branch that landed has its review as it was. */
export async function readNarrative(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
): Promise<ReturnsError<{ narrative: NarrativeView | null; unassigned: string[]; review: BuiltReview }, GitCommandError>> {
  const built = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (built.error) return { error: built.error };
  const review = built.result;
  const landing = landingOf(options.repo_root, headRef);
  if (landing) {
    const narrative = await landedView(dbKey, options, landing);
    return { result: { narrative, unassigned: unassignedOf(narrative, review), review } };
  }
  const stored = await storedNarrative(dbKey, options, headRef);
  if (stored.error) return { error: stored.error };
  return { result: { ...(await joinNarrative(dbKey, options, stored.result, review)), review } };
}

/** A stored narrative joined with its branch's review and what the reviewer said. */
export async function joinNarrative(
  dbKey: DbKey,
  options: Target,
  { branch, key, head_sha, row: stored }: StoredNarrative,
  review: BuiltReview,
): Promise<{ narrative: NarrativeView | null; unassigned: string[]; stubs: string[] }> {
  if (!stored) return { narrative: null, unassigned: unassignedOf(undefined, review), stubs: [] };
  const { row, stubs } = withTrailerClaims(stored, options, review);
  const narrative = toView(row, await answersFor(dbKey, key), await commentsFor(dbKey, key), branch, options.repo_root, {
    head_sha,
    approval: await approvalFor(dbKey, key),
  });
  return { narrative, unassigned: unassignedOf(row.document, review), stubs };
}

/** What's stored for a branch: `branch` is its name, `key` what its notes are saved under. */
export interface StoredNarrative {
  branch: string;
  key: string;
  head_sha: string;
  row: ReviewNarrativeEntity | undefined;
}

/** What's stored for the branch at `headRef`, without building its review. */
export async function storedNarrative(
  dbKey: DbKey,
  options: Target,
  headRef: string,
): Promise<ReturnsError<StoredNarrative, GitCommandError>> {
  const head = resolveRef(options.repo_root, headRef);
  if (head.error) return { error: head.error };
  const branch = reviewBranchName(options.repo_root, headRef, head.result);
  const key = narrativeKey(options, branch);
  return { result: { branch, key, head_sha: head.result, row: (await getReviewNarrative(dbKey, key)).result } };
}

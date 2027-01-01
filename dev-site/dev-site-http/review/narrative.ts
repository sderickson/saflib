/**
 * Reading and writing a branch's narrative, joined with the review's
 * commits (so prefixes resolve and unassigned commits show).
 */
import type { DbKey } from "@saflib/drizzle";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import { currentBranch } from "@saflib/git/refs/current-branch";
import type { ReturnsError } from "@saflib/utils";
import { getReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/get";
import { putReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/put";
import { listReviewAnswers } from "@saflib/dev-site-db/queries/review-answer/list";
import { putReviewAnswer } from "@saflib/dev-site-db/queries/review-answer/put";
import { listReviewComments } from "@saflib/dev-site-db/queries/review-comment/list";
import { createReviewComment } from "@saflib/dev-site-db/queries/review-comment/create";
import { deleteReviewComment } from "@saflib/dev-site-db/queries/review-comment/delete";
import type { ReviewCommentEntity } from "@saflib/dev-site-db/schemas/review-comment";
import { ReviewCommentNotFoundError } from "@saflib/dev-site-db/errors";
import { getReviewApproval } from "@saflib/dev-site-db/queries/review-approval/get";
import { putReviewApproval } from "@saflib/dev-site-db/queries/review-approval/put";
import type {
  ReviewAnswerEntity,
  ReviewBundle,
  ReviewNarrativeEntity,
  ReviewQuestionDefinition,
} from "@saflib/dev-site-db/types";
import { createHash } from "node:crypto";
import { getBranchReview, type BuildReviewOptions, type BuiltReview } from "@saflib/review/branch/build-review";
import { dbFactStore } from "../analyze-commit.ts";
import { claimByTrailers, parseNarrative, renderNarrative, resolveBundleCommits } from "./narrative-format.ts";
import { bundleTrailers } from "./bundle-trailers.ts";
import { verifyNote, type VerifyResult } from "./verify-notes.ts";
import { savedReviews } from "./landed-review.ts";
import { landingOf, type LandedBundle, type Landing } from "./landings.ts";
import { narrativeKey, remoteDefaultBranch } from "./review-target.ts";

/** What to review: the repository, and the submodule path when it is one. */
type Target = BuildReviewOptions & { repo?: string | null };

export class NarrativeProblemsError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(problems.join("; "));
    this.problems = problems;
  }
}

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

function questionView(q: ReviewQuestionDefinition, answer: ReviewAnswerEntity | undefined): QuestionView {
  return {
    ...q,
    answer: answer ? { choice: answer.choice, text: answer.text, answered_at: answer.answered_at.toISOString() } : null,
    status: questionStatus(q, answer),
  };
}

/** The branch a narrative belongs to: the head ref, or the checked-out branch for `HEAD`. */
export function reviewBranchName(repoRoot: string, headRef: string, headHash: string): string {
  if (headRef !== "HEAD") return headRef;
  const b = currentBranch(repoRoot);
  return b.result ?? headHash;
}

/**
 * The base to review a branch against when none is named: the one its
 * narrative was saved with, else the main branch. That's the dev site's
 * `mainRef` for its own repository, and the remote's default branch for a
 * submodule, whose main branch can have another name.
 */
export async function defaultBase(dbKey: DbKey, options: Target, headRef: string, mainRef: string): Promise<string> {
  const branch = headRef === "HEAD" ? currentBranch(options.repo_root).result : headRef;
  const stored = branch ? (await getReviewNarrative(dbKey, narrativeKey(options, branch))).result : undefined;
  if (stored) return stored.base;
  return options.repo ? remoteDefaultBranch(options.repo_root) : mainRef;
}

const answerKey = (bundle: string, question: string) => `${bundle}\u0000${question}`;

const commentView = (c: ReviewCommentEntity): CommentView => ({ id: c.id, body: c.body, created_at: c.created_at.toISOString() });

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

export async function readNarrative(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
): Promise<ReturnsError<{ narrative: NarrativeView | null; unassigned: string[]; review: BuiltReview }, GitCommandError>> {
  const review = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (review.error) return { error: review.error };
  const landing = landingOf(options.repo_root, headRef);
  if (landing) {
    const narrative = await landedView(dbKey, options, landing);
    return { result: { narrative, unassigned: unassignedOf(narrative, review.result), review: review.result } };
  }
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const key = narrativeKey(options, branch);
  const stored = (await getReviewNarrative(dbKey, key)).result;
  const row = stored ? withTrailerClaims(stored, options, review.result).row : undefined;
  const approval = { head_sha: review.result.review.head.hash, approval: await approvalFor(dbKey, key) };
  const narrative = row
    ? toView(row, await answersFor(dbKey, key), await commentsFor(dbKey, key), branch, options.repo_root, approval)
    : null;
  return { result: { narrative, unassigned: unassignedOf(row?.document, review.result), review: review.result } };
}

export async function writeNarrative(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
  markdown: string,
): Promise<ReturnsError<{ narrative: NarrativeView; unassigned: string[]; stubs: string[] }, GitCommandError | NarrativeProblemsError>> {
  const parsed = parseNarrative(markdown);
  if (parsed.problems.length) return { error: new NarrativeProblemsError(parsed.problems) };
  const review = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (review.error) return { error: review.error };
  const resolved = resolveBundleCommits(parsed.document, review.result.review.commits.map((c) => c.hash));
  if (resolved.problems.length) return { error: new NarrativeProblemsError(resolved.problems) };
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const key = narrativeKey(options, branch);
  const saved = (await putReviewNarrative(dbKey, { branch: key, base: baseRef, document: resolved.document })).result!;
  const { row, stubs } = withTrailerClaims(saved, options, review.result);
  return {
    result: {
      narrative: toView(row, await answersFor(dbKey, key), await commentsFor(dbKey, key), branch, options.repo_root, {
        head_sha: review.result.review.head.hash,
        approval: await approvalFor(dbKey, key),
      }),
      unassigned: unassignedOf(row.document, review.result),
      stubs,
    },
  };
}

/** No narrative on the branch, or no such bundle or question in it. */
export class QuestionNotFoundError extends Error {}

/** The choice isn't one of the question's options (or the question is free-form). */
export class InvalidChoiceError extends Error {}

export interface AnswerInput {
  bundle: string;
  question: string;
  choice: string | null;
  text: string | null;
}

/** Save (or, with neither choice nor text, clear) the reviewer's answer to one question. */
export async function answerQuestion(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
  input: AnswerInput,
): Promise<ReturnsError<QuestionView, GitCommandError | QuestionNotFoundError | InvalidChoiceError>> {
  const review = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (review.error) return { error: review.error };
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const key = narrativeKey(options, branch);
  const row = (await getReviewNarrative(dbKey, key)).result;
  const question = row?.document.bundles.find((b) => b.slug === input.bundle)?.questions?.find((q) => q.id === input.question);
  if (!question) return { error: new QuestionNotFoundError(`No question "${input.question}" in bundle "${input.bundle}" on ${branch}`) };
  if (input.choice !== null && !question.options.some((o) => o.id === input.choice)) {
    return { error: new InvalidChoiceError(`"${input.choice}" isn't an option of "${input.question}"`) };
  }
  const text = input.text?.trim() ? input.text : null;
  const saved = await putReviewAnswer(dbKey, {
    branch: key,
    bundle: input.bundle,
    question: input.question,
    choice: input.choice,
    text,
    question_hash: questionHash(question),
  });
  return { result: questionView(question, saved.result ?? undefined) };
}

/** The branch's head has moved past the commit the reviewer saw. */
export class StaleApprovalError extends Error {}

/**
 * Approve the branch to land at `headSha`, the head the reviewer saw (or,
 * with `approved` false, withdraw the approval). Refused when the branch's
 * head is no longer `headSha`, so an approval covers only what was reviewed.
 */
export async function approveBranch(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
  input: { approved: boolean; headSha: string },
): Promise<ReturnsError<ApprovalView | null, GitCommandError | StaleApprovalError>> {
  const at = await narrativeAt(dbKey, options, baseRef, headRef);
  if (at.error) return { error: at.error };
  if (!input.approved) {
    await putReviewApproval(dbKey, { branch: at.result.key, head: null });
    return { result: null };
  }
  if (at.result.headSha !== input.headSha) {
    return { error: new StaleApprovalError(`${at.result.branch} is now at ${at.result.headSha.slice(0, 8)}, not ${input.headSha.slice(0, 8)}: reload and review what's new`) };
  }
  const saved = (await putReviewApproval(dbKey, { branch: at.result.key, head: input.headSha })).result!;
  return { result: { head: saved.head, approved_at: saved.approved_at.toISOString() } };
}

/** No narrative on the branch, or no such bundle in it. */
export class BundleNotFoundError extends Error {}

/** No comment with that id on the branch. */
export class CommentNotFoundError extends Error {}

/** The narrative's key for the branch at `headRef`, and the narrative stored under it. */
async function narrativeAt(dbKey: DbKey, options: Target, baseRef: string, headRef: string) {
  const review = await getBranchReview(dbFactStore(dbKey), options, baseRef, headRef);
  if (review.error) return { error: review.error };
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const key = narrativeKey(options, branch);
  return { result: { branch, key, headSha: review.result.review.head.hash, row: (await getReviewNarrative(dbKey, key)).result } };
}

/** Add the reviewer's comment on one bundle of the branch's narrative. */
export async function addComment(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
  input: { bundle: string; body: string },
): Promise<ReturnsError<CommentView, GitCommandError | BundleNotFoundError>> {
  const at = await narrativeAt(dbKey, options, baseRef, headRef);
  if (at.error) return { error: at.error };
  const { branch, key, row } = at.result;
  if (!row?.document.bundles.some((b) => b.slug === input.bundle)) {
    return { error: new BundleNotFoundError(`No bundle "${input.bundle}" in the narrative on ${branch}`) };
  }
  const saved = await createReviewComment(dbKey, { branch: key, bundle: input.bundle, body: input.body });
  return { result: commentView(saved.result!) };
}

/** Delete one of the reviewer's comments on the branch's narrative. */
export async function removeComment(
  dbKey: DbKey,
  options: Target,
  baseRef: string,
  headRef: string,
  id: string,
): Promise<ReturnsError<CommentView, GitCommandError | CommentNotFoundError>> {
  const at = await narrativeAt(dbKey, options, baseRef, headRef);
  if (at.error) return { error: at.error };
  const deleted = await deleteReviewComment(dbKey, { branch: at.result.key, id });
  if (deleted.error instanceof ReviewCommentNotFoundError) return { error: new CommentNotFoundError(deleted.error.message) };
  return { result: commentView(deleted.result!) };
}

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
import { narrativeKey } from "./review-target.ts";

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

export interface BundleView extends Omit<ReviewBundle, "questions"> {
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

const answerKey = (bundle: string, question: string) => `${bundle}\u0000${question}`;

const commentView = (c: ReviewCommentEntity): CommentView => ({ id: c.id, body: c.body, created_at: c.created_at.toISOString() });

function toView(row: ReviewNarrativeEntity, answers: ReviewAnswerEntity[], comments: ReviewCommentEntity[], branch: string, repoRoot: string): NarrativeView {
  const byKey = new Map(answers.map((a) => [answerKey(a.bundle, a.question), a]));
  const lastCommitVerify = (commits: string[]) => (commits.length ? verifyNote(repoRoot, commits.at(-1)!) : null);
  return {
    branch,
    base: row.base,
    title: row.document.title,
    overview: row.document.overview,
    bundles: row.document.bundles.map((b) => ({
      ...b,
      questions: (b.questions ?? []).map((q) => questionView(q, byKey.get(answerKey(b.slug, q.id)))),
      comments: comments.filter((c) => c.bundle === b.slug).map(commentView),
      verify: lastCommitVerify(b.commits),
    })),
    markdown: renderNarrative(row.document),
    updated_at: row.updated_at.toISOString(),
  };
}

async function answersFor(dbKey: DbKey, branch: string): Promise<ReviewAnswerEntity[]> {
  return (await listReviewAnswers(dbKey, { branch })).result ?? [];
}

async function commentsFor(dbKey: DbKey, branch: string): Promise<ReviewCommentEntity[]> {
  return (await listReviewComments(dbKey, { branch })).result ?? [];
}

function unassignedOf(row: ReviewNarrativeEntity | undefined, review: BuiltReview): string[] {
  const claimed = new Set(row?.document.bundles.flatMap((b) => b.commits) ?? []);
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
  const branch = reviewBranchName(options.repo_root, headRef, review.result.review.head.hash);
  const key = narrativeKey(options, branch);
  const stored = (await getReviewNarrative(dbKey, key)).result;
  const row = stored ? withTrailerClaims(stored, options, review.result).row : undefined;
  const narrative = row ? toView(row, await answersFor(dbKey, key), await commentsFor(dbKey, key), branch, options.repo_root) : null;
  return { result: { narrative, unassigned: unassignedOf(row, review.result), review: review.result } };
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
      narrative: toView(row, await answersFor(dbKey, key), await commentsFor(dbKey, key), branch, options.repo_root),
      unassigned: unassignedOf(row, review.result),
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
  return { result: { branch, key, row: (await getReviewNarrative(dbKey, key)).result } };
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

/**
 * What was said in the review of a branch that landed. Notes, answers,
 * comments and the approval are stored by the branch's name, which a later
 * branch can take, so they're copied under the merge commit once it's there.
 */
import type { DbKey } from "@saflib/drizzle";
import { insertLandedReview } from "@saflib/dev-site-db/queries/landed-review/insert";
import { listLandedReviews } from "@saflib/dev-site-db/queries/landed-review/list";
import { getReviewApproval } from "@saflib/dev-site-db/queries/review-approval/get";
import { listReviewAnswers } from "@saflib/dev-site-db/queries/review-answer/list";
import { listReviewComments } from "@saflib/dev-site-db/queries/review-comment/list";
import { listReviewNarratives } from "@saflib/dev-site-db/queries/review-narratives/list";
import type { LandedReviewEntity } from "@saflib/dev-site-db/schemas/landed-review";
import type { ReviewNarrativeEntity } from "@saflib/dev-site-db/schemas/review-narratives";
import { bundleTrailers } from "./bundle-trailers.ts";
import type { Landing } from "./landings.ts";
import { claimByTrailers } from "./narrative-format.ts";
import { narrativeKey, type ReviewTarget } from "./review-target.ts";

type Target = Pick<ReviewTarget, "repo_root"> & { repo?: string | null };

/** Ends the name of the branch a PR is made from: the reviewed one, squashed. Its notes list the commits that land. */
export const SQUASHED = "-squashed";

/** How much later than the merge, by this machine's clock, something may have been said before it. */
const CLOCK_SKEW_MS = 60_000;

/** The saved reviews of `landings`, by merge commit, after saving any of them that wasn't. */
export async function savedReviews(dbKey: DbKey, target: Target, landings: Landing[]): Promise<Map<string, LandedReviewEntity>> {
  const repo = target.repo ?? "";
  const list = async () => new Map((await listLandedReviews(dbKey, { repo })).result!.map((row) => [row.merge, row]));
  const saved = await list();
  const unsaved = landings.filter((landing) => !saved.has(landing.merge));
  if (!unsaved.length) return saved;
  const narratives = ownNarratives(target, (await listReviewNarratives(dbKey)).result!);
  let added = false;
  for (const landing of unsaved) {
    const notes = notesFor(landing, narratives);
    if (!notes) continue;
    await saveReview(dbKey, target, landing, notes);
    added = true;
  }
  return added ? list() : saved;
}

interface Notes extends Pick<ReviewNarrativeEntity, "document" | "updated_at"> {
  branch: string;
}

/** The repository's own notes, by branch rather than by key. */
function ownNarratives(target: Target, all: ReviewNarrativeEntity[]): Notes[] {
  const prefix = narrativeKey(target, "");
  // A branch's name can't have a colon, so one in a key follows a repository.
  const own = all.filter(({ branch }) => branch.startsWith(prefix) && !branch.slice(prefix.length).includes(":"));
  return own.map(({ branch, document, updated_at }) => ({ branch: branch.slice(prefix.length), document, updated_at }));
}

/**
 * The notes written about a landing: those listing only commits it brought in.
 * When a branch built on another, both branches' do, and the one listing more
 * is about all of it.
 */
function notesFor(landing: Landing, narratives: Notes[]): Notes | null {
  const landed = new Set(landing.commits);
  const listed = ({ document }: Notes) => new Set(document.bundles.flatMap((b) => b.commits));
  const candidates = narratives
    .map((notes) => ({ notes, commits: listed(notes) }))
    .filter(({ commits }) => commits.size > 0 && [...commits].every((c) => landed.has(c)))
    .sort((a, b) => b.commits.size - a.commits.size || b.notes.updated_at.getTime() - a.notes.updated_at.getTime());
  return candidates[0]?.notes ?? null;
}

async function saveReview(dbKey: DbKey, target: Target, landing: Landing, notes: Notes): Promise<void> {
  const branch = notes.branch.endsWith(SQUASHED) ? notes.branch.slice(0, -SQUASHED.length) : notes.branch;
  const key = narrativeKey(target, branch);
  // Anything later is about another branch of the same name.
  const until = Date.parse(landing.landed_at) + CLOCK_SKEW_MS;
  const inTime = (at: Date) => at.getTime() <= until;
  const answers = (await listReviewAnswers(dbKey, { branch: key })).result!.filter((a) => inTime(a.answered_at));
  const comments = (await listReviewComments(dbKey, { branch: key })).result!.filter((c) => inTime(c.created_at));
  const approval = (await getReviewApproval(dbKey, key)).result;
  await insertLandedReview(dbKey, {
    repo: target.repo ?? "",
    merge: landing.merge,
    branch,
    document: claimByTrailers(notes.document, landing.commits, bundleTrailers(target.repo_root, landing.base, landing.head)).document,
    answers: answers.map(({ branch: _, answered_at, ...a }) => ({ ...a, answered_at: answered_at.toISOString() })),
    comments: comments.map(({ branch: _, created_at, ...c }) => ({ ...c, created_at: created_at.toISOString() })),
    approval: approval && inTime(approval.approved_at) ? { head: approval.head, approved_at: approval.approved_at.toISOString() } : null,
  });
}

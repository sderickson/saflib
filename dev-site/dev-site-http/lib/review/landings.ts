/**
 * A repository's landed branches, from git alone. Landing makes a merge commit
 * on the main branch, and what it merged has a commit for each bundle, whose
 * message is the bundle's title and summary.
 */
import { isAncestor } from "@saflib/git/commits/is-ancestor";
import { logMessages, type CommitMessage } from "@saflib/git/commits/log-messages";
import { mergeBase } from "@saflib/git/commits/merge-base";
import type { GitCommandError } from "@saflib/git/errors/git-command-error";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import type { ReviewBundle, ReviewBundleKind } from "@saflib/dev-site-db/schemas/review-narratives";
import type { ReturnsError } from "@saflib/utils";
import { remoteDefaultBranch } from "./review-target.ts";

/** A bundle as its commit tells it. One commit may hold several, and it may not say what kind it is. */
export type LandedBundle = Omit<ReviewBundle, "kind" | "questions"> & { kind: ReviewBundleKind | null };

/** A merge commit on the main branch, and the branch it brought in. */
export interface Landing {
  merge: string;
  /** Where the branch forked from main. */
  base: string;
  /** The last commit of the branch. */
  head: string;
  title: string;
  /** Markdown: the pull request's description. */
  overview: string;
  pull_request: number | null;
  /** ISO 8601. */
  landed_at: string;
  /** The branch's commits, oldest first. */
  commits: string[];
  bundles: LandedBundle[];
}

/** What landed doesn't change, so each is read once. By repository and merge commit. */
const landings = new Map<string, Landing>();
/** Each repository's merges, newest first, and the main branch's commit they were read at. */
const merges = new Map<string, { tip: string; list: CommitMessage[] }>();

/** Every merge on the main branch, newest first. */
function listMerges(repoRoot: string): ReturnsError<CommitMessage[], GitCommandError> {
  const tip = mainTip(repoRoot);
  if (tip.error) return { error: tip.error };
  const known = merges.get(repoRoot);
  if (known?.tip === tip.result) return { result: known.list };
  const list = logMessages(repoRoot, tip.result, { commits: "merged" });
  if (list.error) return { error: list.error };
  merges.set(repoRoot, { tip: tip.result, list: list.result });
  return { result: list.result };
}

/** The main branch's commit: `origin`'s, unless the local one is ahead of it. */
function mainTip(repoRoot: string): ReturnsError<string, GitCommandError> {
  const main = remoteDefaultBranch(repoRoot);
  const local = resolveRef(repoRoot, `refs/heads/${main}`);
  const remote = resolveRef(repoRoot, `refs/remotes/origin/${main}`);
  if (remote.error) return local;
  if (local.error) return remote;
  return isAncestor(repoRoot, remote.result, local.result).result ? local : remote;
}

function readLanding(repoRoot: string, merge: CommitMessage): ReturnsError<Landing, GitCommandError> {
  const key = `${repoRoot}\0${merge.hash}`;
  const known = landings.get(key);
  if (known) return { result: known };
  const [main, head] = merge.parentHashes as [string, string];
  const base = mergeBase(repoRoot, main, head);
  if (base.error) return { error: base.error };
  const commits = logMessages(repoRoot, `${main}..${head}`, { commits: "work" });
  if (commits.error) return { error: commits.error };
  const oldestFirst = commits.result.reverse();
  const landing: Landing = {
    merge: merge.hash,
    base: base.result,
    head,
    ...describeMerge(merge),
    landed_at: new Date(merge.committedAt).toISOString(),
    commits: oldestFirst.map((c) => c.hash),
    bundles: oldestFirst.flatMap(bundlesOf),
  };
  landings.set(key, landing);
  return { result: landing };
}

/** The newest `limit` landings, newest first, and whether there are older ones. */
export function listLandings(repoRoot: string, limit: number): ReturnsError<{ landings: Landing[]; more: boolean }, GitCommandError> {
  const list = listMerges(repoRoot);
  if (list.error) return { error: list.error };
  const out: Landing[] = [];
  for (const merge of list.result.slice(0, limit)) {
    const landing = readLanding(repoRoot, merge);
    if (landing.error) return { error: landing.error };
    out.push(landing.result);
  }
  return { result: { landings: out, more: list.result.length > limit } };
}

/** The landing whose branch ended at `head`, when that's a full commit hash and it landed. */
export function landingOf(repoRoot: string, head: string): Landing | null {
  if (!/^[0-9a-f]{40}$/.test(head)) return null;
  const merge = listMerges(repoRoot).result?.find((m) => m.parentHashes[1] === head);
  return (merge && readLanding(repoRoot, merge).result) ?? null;
}

/** What `saf-dev-site review publish` ends each pull request's description with. */
const PUBLISH_NOTE = /\s*One commit per feature or fix; the review[\s\S]*?`saf-dev-site\s+review\s+publish`\.\s*/;

/** A merge commit's title, description and pull request, in either of the ways GitHub words it. */
export function describeMerge({ subject, body }: Pick<CommitMessage, "subject" | "body">): Pick<Landing, "title" | "overview" | "pull_request"> {
  const text = body.replace(PUBLISH_NOTE, "\n").trim();
  const byNumber = /^Merge pull request #(\d+) from \S+/.exec(subject);
  if (byNumber) {
    const [title, ...rest] = text.split("\n");
    return { title: title || subject, overview: rest.join("\n").trim(), pull_request: Number(byNumber[1]) };
  }
  const titled = /^(.+?) \(#(\d+)\)$/.exec(subject);
  return { title: titled?.[1] ?? subject, overview: text, pull_request: titled ? Number(titled[2]) : null };
}

const SECTION = /^## (Feature|Fix|Refactor|Chore): (.+)$/;
/** What the squash writes after the bundles, before the trailers. */
const SQUASH_NOTE = /^Squashed (?:together because|from \d+ commits:)/;
const TRAILERS = /\n*(?:^|\n\n)(?:[A-Za-z][A-Za-z-]*: .+\n?)+$/;

/** The bundles in one commit: a section for each when it has several, else the commit itself. */
export function bundlesOf({ hash, subject, body }: Pick<CommitMessage, "hash" | "subject" | "body">): LandedBundle[] {
  const lines = body.split("\n");
  const end = lines.findIndex((line) => SQUASH_NOTE.test(line));
  const text = end < 0 ? body.replace(TRAILERS, "").trim() : lines.slice(0, end).join("\n").trim();
  const slug = hash.slice(0, 8);
  if (!SECTION.test(text.split("\n")[0]!)) return [{ slug, kind: null, title: subject, summary: text, commits: [hash] }];
  const bundles: LandedBundle[] = [];
  for (const line of text.split("\n")) {
    const section = SECTION.exec(line);
    if (section) bundles.push({ slug: `${slug}-${bundles.length + 1}`, kind: section[1]!.toLowerCase() as ReviewBundleKind, title: section[2]!, summary: "", commits: [hash] });
    else bundles.at(-1)!.summary += `${line}\n`;
  }
  return bundles.map((b) => ({ ...b, summary: b.summary.trim() }));
}

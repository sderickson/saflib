/**
 * Pure helpers for the branch review page: laying out one-line contracts
 * for reading, a line diff for before/after, and count totals.
 */
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";

export type BranchReview = DevSiteResponseBody["getBranchReview"][200]["review"];
export type ReviewPackage = BranchReview["packages"][number];
export type BranchReviewPackage = DevSiteResponseBody["getBranchReviewPackage"][200]["review_package"];
export type ReviewItem = BranchReviewPackage["items"][number];
export type ReviewItemSide = NonNullable<ReviewItem["after"]>;
export type ReviewChangeCounts = ReviewPackage["counts"]["interface"];
export type ReviewSection = ReviewItem["section"];

/** Split `text` at `sep` where it isn't nested in brackets, parens, braces or quotes. */
function splitTopLevel(text: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quote) {
      if (ch === quote && text[i - 1] !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if ("([{<".includes(ch)) depth++;
    else if (")]}>".includes(ch) && text[i - 1] !== "=") depth--;
    else if (depth === 0 && text.startsWith(sep, i)) {
      parts.push(text.slice(start, i));
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter((p) => p.length > 0);
}

/**
 * Lay a one-line contract out for reading: object and interface members on
 * their own lines, long parameter lists one per line. Multi-line text
 * (classes, YAML, SQL) is returned as is.
 */
export function formatContract(text: string | null | undefined): string {
  if (!text) return "";
  if (text.includes("\n")) return text;
  const m = /^(.*?)\{ (.*) \}$/.exec(text);
  if (m && !m[1]!.includes("(")) {
    const members = splitTopLevel(m[2]!, "; ");
    if (members.length > 1) return `${m[1]}{\n${members.map((x) => `  ${x};`).join("\n")}\n}`;
  }
  // `= [ a, b, … ] as const` / `= { a: 1, b: 2 }`: one element per line.
  const lit = /^(= )(\[|\{) (.*) (\]|\})(.*)$/.exec(text);
  if (lit && text.length > 60) {
    const parts = splitTopLevel(lit[3]!, ", ").map((p) => p.replace(/,$/, ""));
    if (parts.length > 1) return `${lit[1]}${lit[2]}\n${parts.map((p) => `  ${p},`).join("\n")}\n${lit[4]}${lit[5]}`;
  }
  const fn = /^(<[^>]*>)?\((.*)\)(: .*)?$/.exec(text);
  if (fn && text.length > 80) {
    const params = splitTopLevel(fn[2]!, ", ");
    if (params.length > 1) return `${fn[1] ?? ""}(\n${params.map((p) => `  ${p},`).join("\n")}\n)${fn[3] ?? ""}`;
  }
  return text;
}

export type TextDiffLine = { kind: "add" | "del" | "ctx"; text: string };
/** A diff line, or a gap marker between the passages `focusDiff` kept. */
export type FocusedDiffLine = TextDiffLine | { kind: "gap"; text: string };

/**
 * The changed passages of a diff that mention `term`: each run of changed
 * lines with `context` lines around it, kept when any of its lines mention
 * the term. Empty when no changed passage does.
 */
export function focusDiff(lines: TextDiffLine[], term: string, context = 3): FocusedDiffLine[] {
  const hunks: Array<[number, number]> = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]!.kind === "ctx") continue;
    const start = Math.max(0, i - context);
    let end = i;
    while (end + 1 < lines.length && (lines[end + 1]!.kind !== "ctx" || lines.slice(end + 1, end + 1 + context * 2).some((l) => l.kind !== "ctx"))) end++;
    const last = Math.min(lines.length - 1, end + context);
    hunks.push([start, last]);
    i = last;
  }
  const out: FocusedDiffLine[] = [];
  let lastEnd = -1;
  for (const [a, b] of hunks) {
    const hunk = lines.slice(a, b + 1);
    if (!hunk.some((l) => l.text.includes(term))) continue;
    if (out.length || a > 0) out.push({ kind: "gap", text: "…" });
    out.push(...hunk);
    lastEnd = b;
  }
  if (out.length && lastEnd < lines.length - 1) out.push({ kind: "gap", text: "…" });
  return out;
}

const MAX_LCS = 1_000_000;

/** Line diff (LCS); falls back to all-removed then all-added for very large inputs. */
export function lineDiff(before: string, after: string): TextDiffLine[] {
  const a = before ? before.split("\n") : [];
  const b = after ? after.split("\n") : [];
  if (a.length * b.length > MAX_LCS) {
    return [...a.map((text) => ({ kind: "del" as const, text })), ...b.map((text) => ({ kind: "add" as const, text }))];
  }
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  const out: TextDiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ kind: "ctx", text: a[i]! });
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      out.push({ kind: "del", text: a[i++]! });
    } else {
      out.push({ kind: "add", text: b[j++]! });
    }
  }
  while (i < a.length) out.push({ kind: "del", text: a[i++]! });
  while (j < b.length) out.push({ kind: "add", text: b[j++]! });
  return out;
}

export function totalChanges(c: ReviewChangeCounts): number {
  return c.added + c.changed + c.removed + c.moved;
}

/**
 * A package page reads symbol by symbol: each symbol shows its own tests,
 * reference page and doc passages, so Docs (now "Overview": the package's
 * guides) and Tests ("Other tests") keep only what isn't about one symbol.
 */
export const SECTION_LABELS: Record<ReviewSection, string> = {
  interface: "Public interface",
  "data-model": "Data model",
  docs: "Overview",
  behaviors: "Other tests",
  dependencies: "Dependencies",
  internals: "Internals",
};

export const SECTION_ORDER: ReviewSection[] = ["docs", "interface", "data-model", "internals", "dependencies", "behaviors"];

export const CHANGE_ORDER: ReviewItem["change"][] = ["added", "changed", "moved", "removed"];

export const KIND_LABELS: Record<ReviewItem["kind"], string> = {
  export: "symbol",
  cli: "command",
  route: "route",
  schema: "schema",
  table: "table",
  column: "column",
  migration: "migration",
  test: "test",
  dependency: "dependency",
  doc: "doc",
};

/** The side to describe an item by: head, or base when removed. */
export function primarySide(item: ReviewItem): ReviewItemSide {
  return (item.after ?? item.before)!;
}

/** The text compared for an item's contract. */
export function contractText(side: ReviewItemSide | null): string {
  if (!side) return "";
  return formatContract(side.body ?? side.title);
}

export type ReviewNarrative = NonNullable<DevSiteResponseBody["getReviewNarrative"][200]["narrative"]>;
export type ReviewBundle = ReviewNarrative["bundles"][number];

/** Where a landed branch's review is: a commit of it names the review, so `repo` is whichever repository it's in. */
export const landedReviewLink = (landed: { base: string; head: string }, repo: string | null) => ({
  path: "/review",
  query: { ...(repo ? { repo } : {}), base: landed.base, head: landed.head },
});
export type ReviewQuestion = ReviewBundle["questions"][number];
export type ReviewCommit = BranchReview["commits"][number];

/** What items need to show "Changed in": each commit's subject and the bundles that claim it. */
export interface CommitContext {
  commits: Map<string, ReviewCommit>;
  bundlesByCommit: Map<string, ReviewBundle[]>;
}

/** Provided by the review page as a ComputedRef<CommitContext>. */
export const COMMIT_CONTEXT_KEY = Symbol("reviewCommitContext");

/** Provided by a review section: the submodule (`repo`) it reviews, as a ref of its path or null for the dev site's own repository. */
export const REVIEW_REPO_KEY = Symbol("reviewRepo");

/** Provided by a bundle's card as a ComputedRef<string[]>: its commits, which its files' diffs are limited to. */
export const BUNDLE_COMMITS_KEY = Symbol("reviewBundleCommits");

export function buildCommitContext(commits: ReviewCommit[], bundles: ReviewBundle[]): CommitContext {
  const bundlesByCommit = new Map<string, ReviewBundle[]>();
  for (const b of bundles) for (const h of b.commits) bundlesByCommit.set(h, [...(bundlesByCommit.get(h) ?? []), b]);
  return { commits: new Map(commits.map((c) => [c.hash, c])), bundlesByCommit };
}

/** Items grouped by package, packages in name order. */
export function groupByPackage(items: ReviewItem[]): Array<{ package_name: string; items: ReviewItem[] }> {
  const m = new Map<string, ReviewItem[]>();
  for (const i of items) m.set(i.package_name, [...(m.get(i.package_name) ?? []), i]);
  return [...m].sort(([a], [b]) => a.localeCompare(b)).map(([package_name, items]) => ({ package_name, items }));
}

/** What's about one symbol: its changed tests, its reference page, and written docs whose changes mention it. */
export interface RelatedItems {
  tests: ReviewItem[];
  refs: ReviewItem[];
  mentions: ReviewItem[];
}

/**
 * Looks up, among `items`, what's about each symbol (tests and reference
 * pages that cover it, docs it's mentioned in), and which items are shown
 * inside a symbol rather than on their own.
 */
export function relatedItemsOf(items: ReviewItem[]): {
  relatedOf: (item: ReviewItem) => RelatedItems | undefined;
  isCovered: (item: ReviewItem) => boolean;
  byId: Map<string, ReviewItem>;
} {
  const byId = new Map(items.map((i) => [i.id, i]));
  const isCovered = (i: ReviewItem) => !!i.covers && byId.has(i.covers);
  const coveredBy = new Map<string, ReviewItem[]>();
  for (const i of items) if (isCovered(i)) coveredBy.set(i.covers!, [...(coveredBy.get(i.covers!) ?? []), i]);
  const relatedOf = (item: ReviewItem) => {
    const covered = coveredBy.get(item.id) ?? [];
    const mentions = (item.doc_mentions ?? []).map((id) => byId.get(id)).filter((d): d is ReviewItem => !!d);
    if (!covered.length && !mentions.length) return undefined;
    return { tests: covered.filter((i) => i.kind === "test"), refs: covered.filter((i) => i.kind === "doc"), mentions };
  };
  return { relatedOf, isCovered, byId };
}

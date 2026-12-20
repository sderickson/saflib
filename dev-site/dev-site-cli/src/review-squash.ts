/**
 * Squash a branch into one commit per review bundle (`saf-dev-site review
 * squash`): the narrative's bundles say which commits make up each feature,
 * fix or refactoring, and this rebuilds the branch from its base with one
 * commit per bundle, on a new branch. The original branch is never touched.
 *
 * The algorithm, in a throwaway worktree:
 *
 * 1. Bundles start in the order of their first commit.
 * 2. Each bundle's commits are cherry-picked in their original order without
 *    committing, then committed as one.
 * 3. When a pick conflicts, the bundle depends on a commit of a bundle that
 *    comes later (the one whose earlier commit touched the conflicting
 *    files). The other order is tried first (that bundle moves ahead); if
 *    that conflicts too, the two merge into one commit. Then it starts over.
 * 4. The result's tree must equal the branch's, or nothing is written: the
 *    squashed tip is the same code CI already checked. Only the
 *    intermediate commits are new states.
 *
 * Submodule pointers (a product's `saflib`) are rewritten through a map from
 * the submodule's own squash (`writeMap`): each old commit maps to the first
 * squashed commit that contains all of it. The pointer only moves forward,
 * so the final one is the submodule's squashed tip.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

/** A bundle as the narrative API returns it (commits are full hashes). */
export interface SquashBundle {
  slug: string;
  kind: string;
  title: string;
  summary: string;
  commits: string[];
  /** The bundle's questions; each one's current state goes in the commit message as a decision. */
  questions?: SquashQuestion[];
}

/** A question as the narrative API returns it (only what the message needs). */
export interface SquashQuestion {
  prompt: string;
  options: Array<{ label: string; current: boolean }>;
  current_text: string | null;
}

/** From a submodule's squash: each old commit, and the squashed commit that first contains all of it. */
export interface SubmoduleMap {
  /** Old commit → new commit. */
  includes: Record<string, string>;
  /** The squashed commits, in order. */
  order: string[];
}

export interface SquashOptions {
  /** The repository (any directory in it). */
  repo: string;
  base: string;
  head: string;
  bundles: SquashBundle[];
  /** Branch to write the result to (created or reset). Never the checked-out branch. */
  branch: string;
  /** Submodule path → the map from its own squash. */
  submodules?: Record<string, SubmoduleMap>;
  log?: (line: string) => void;
}

export interface SquashGroup {
  slugs: string[];
  /** Original commits, in branch order. */
  commits: string[];
  /** The squashed commit; null when the bundle's changes cancel out. */
  commit: string | null;
  /** Why bundles were merged, when they were. */
  mergedBecause: string[];
}

export interface SquashResult {
  branch: string;
  tip: string;
  groups: SquashGroup[];
  /** Original commit → the squashed commit of its group. */
  mapping: Record<string, string>;
  /** For a superproject's squash: see {@link SubmoduleMap}. */
  submoduleMap: SubmoduleMap;
  notes: string[];
}

interface Group {
  slugs: string[];
  commits: string[];
  bundles: SquashBundle[];
  mergedBecause: string[];
}

type Attempt =
  | { ok: true; commits: (string | null)[] }
  | { ok: false; group: number; commit: string; files: string[] };

function git(cwd: string, args: string[], input?: string): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 }).trim();
}

function gitOk(cwd: string, args: string[]): boolean {
  return spawnSync("git", args, { cwd, stdio: "ignore" }).status === 0;
}

function short(hash: string): string {
  return hash.slice(0, 8);
}

/** Words filled to 72 columns, every line after the first indented. */
function fill(text: string, first: string, indent: string): string[] {
  const out: string[] = [];
  let line = first;
  let words = 0;
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (words && line.length + 1 + w.length > 72) {
      out.push(line);
      line = indent + w;
    } else line = words ? `${line} ${w}` : line + w;
    words++;
  }
  if (words) out.push(line);
  return out;
}

/**
 * Markdown rewrapped to 72 columns for a commit body: paragraphs and list
 * items filled (items keep a hanging indent), code blocks, tables and
 * headings left alone.
 */
export function wrapMarkdown(markdown: string): string {
  const out: string[] = [];
  const lines = markdown.trim().split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trimStart().startsWith("```")) {
      out.push(line);
      while (++i < lines.length) {
        out.push(lines[i]!);
        if (lines[i]!.trimStart().startsWith("```")) break;
      }
      continue;
    }
    if (!line.trim() || /^#{1,6}\s/.test(line) || line.startsWith("|")) {
      out.push(line.trimEnd());
      continue;
    }
    const item = /^(\s*(?:[-*+]|\d+\.)\s+)(.*)$/.exec(line);
    const lead = item ? item[1]! : (/^\s*/.exec(line)![0]);
    let text = item ? item[2]! : line.trim();
    // Continuation lines: not blank, not a new block.
    while (
      i + 1 < lines.length &&
      lines[i + 1]!.trim() &&
      !/^\s*(?:[-*+]|\d+\.)\s/.test(lines[i + 1]!) &&
      !/^#{1,6}\s/.test(lines[i + 1]!) &&
      !lines[i + 1]!.trimStart().startsWith("```") &&
      !lines[i + 1]!.startsWith("|")
    ) {
      text += ` ${lines[++i]!.trim()}`;
    }
    out.push(...fill(text, lead, " ".repeat(lead.length)));
  }
  return out.join("\n");
}

const KIND_LABELS: Record<string, string> = { feature: "Feature", fix: "Fix", refactor: "Refactor", chore: "Chore" };

/** How a question stands, as the review export puts it. */
function decisionOf(q: SquashQuestion): string {
  return q.options.find((o) => o.current)?.label ?? q.current_text ?? "Open.";
}

/** A bundle's full text: its summary, then its decisions. */
function bundleBody(b: SquashBundle): string {
  const parts = [b.summary.trim()];
  if (b.questions?.length) parts.push(["Decisions:", "", ...b.questions.map((q) => `- ${q.prompt} ${decisionOf(q)}`)].join("\n"));
  return wrapMarkdown(parts.filter(Boolean).join("\n\n"));
}

/** Merged bundles' subject: their titles, if they fit in 72 columns. */
function subject(bundles: SquashBundle[]): string {
  const all = bundles.map((b) => b.title).join("; ");
  return all.length <= 72 ? all : `${bundles[0]!.title} (and ${bundles.length - 1} more)`;
}

/** Trailers that only steer the squash itself, so aren't carried onto it. */
const SQUASH_ONLY_TRAILERS = new Set(["bundle"]);

/**
 * The squashed commit's message: the bundle's title, then its whole review
 * text (summary and decisions). Merged bundles get a section each, under
 * their kind and title, and say what tied them.
 */
function commitMessage(repo: string, group: Group): string {
  const lines = [subject(group.bundles), ""];
  if (group.bundles.length === 1) {
    lines.push(bundleBody(group.bundles[0]!));
  } else {
    for (const b of group.bundles) lines.push(`## ${KIND_LABELS[b.kind] ?? b.kind}: ${b.title}`, "", bundleBody(b), "");
    lines.push(wrapMarkdown(`Squashed together because ${group.mergedBecause.join("; ")}.`));
  }
  lines.push("", wrapMarkdown(`Squashed from ${group.commits.length} commits: ${group.commits.map(short).join(" ")}.`));
  // Every trailer of the squashed commits (Co-Authored-By, Support-Ticket,
  // ...), as git parses them, so what reads them after a land (a deploy
  // marking tickets) still finds them; Bundle: only steered the squash.
  const trailers = new Set<string>();
  for (const c of group.commits) {
    for (const l of git(repo, ["log", "-1", "--format=%(trailers:only,unfold)", c]).split("\n")) {
      const key = l.split(":", 1)[0]!.trim().toLowerCase();
      if (l.trim() && !SQUASH_ONLY_TRAILERS.has(key)) trailers.add(l.trim());
    }
  }
  if (trailers.size) lines.push("", ...trailers);
  return lines.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
}

/**
 * Author and committer for a squashed commit, from its group's last commit
 * (author name from the first): the same branch squashes to the same
 * hashes, so re-running with nothing changed pushes nothing.
 */
function identityEnv(repo: string, group: Group): NodeJS.ProcessEnv {
  const firstAuthor = git(repo, ["log", "-1", "--format=%an%x00%ae", group.commits[0]!]).split("\0");
  const last = git(repo, ["log", "-1", "--format=%aI%x00%cn%x00%ce%x00%cI", group.commits[group.commits.length - 1]!]).split("\0");
  return {
    ...process.env,
    GIT_AUTHOR_NAME: firstAuthor[0],
    GIT_AUTHOR_EMAIL: firstAuthor[1],
    GIT_AUTHOR_DATE: last[0],
    GIT_COMMITTER_NAME: last[1],
    GIT_COMMITTER_EMAIL: last[2],
    GIT_COMMITTER_DATE: last[3],
  };
}

/** Where `head` forked from `base`, going by `origin/<base>` when the local branch is missing or behind (as the review does). */
function forkPoint(repo: string, base: string, head: string): string {
  const found = [base, `refs/remotes/origin/${base}`].flatMap((ref) => {
    const r = spawnSync("git", ["merge-base", ref, head], { cwd: repo, encoding: "utf8" });
    return r.status === 0 ? [r.stdout.trim()] : [];
  });
  if (!found.length) throw new Error(`${base} isn't a branch here, or shares no history with ${short(head)}`);
  const [first, second] = found as [string, string?];
  return second && gitOk(repo, ["merge-base", "--is-ancestor", first, second]) ? second : first;
}

/**
 * Squashes `base..head` into one commit per bundle on `branch`. Merges of
 * `base` into the branch are skipped. Throws, writing nothing, when a commit
 * is in no bundle (or two), when the branch merges in anything else, or when
 * the result's tree differs from the branch's.
 */
export function squashByBundles(options: SquashOptions): SquashResult {
  const log = options.log ?? (() => {});
  const repo = git(options.repo, ["rev-parse", "--show-toplevel"]);
  const head = git(repo, ["rev-parse", `${options.head}^{commit}`]);
  const base = forkPoint(repo, options.base, head);
  const current = spawnSync("git", ["symbolic-ref", "-q", "--short", "HEAD"], { cwd: repo, encoding: "utf8" }).stdout.trim();
  if (options.branch === current) throw new Error(`${options.branch} is checked out; squash to another branch`);
  // Merging the base in (updating the branch) is fine: what it brought is
  // already in `base`, so the merge is skipped (and the tree check below
  // catches a conflict resolution it would lose). Any other merge isn't.
  for (const merge of git(repo, ["rev-list", "--merges", `${base}..${head}`]).split("\n").filter(Boolean)) {
    const others = git(repo, ["rev-list", "--parents", "-n1", merge]).split(" ").slice(2);
    const foreign = others.filter((p) => !gitOk(repo, ["merge-base", "--is-ancestor", p, base]));
    if (foreign.length) {
      throw new Error(`${short(merge)} merges in work that isn't on ${options.base}; squash needs a branch whose only merges bring in ${options.base}`);
    }
  }

  const commits = git(repo, ["rev-list", "--reverse", "--no-merges", `${base}..${head}`]).split("\n").filter(Boolean);
  const index = new Map(commits.map((c, i) => [c, i]));
  const owner = new Map<string, string>();
  for (const b of options.bundles) {
    for (const c of b.commits) {
      if (!index.has(c)) throw new Error(`${short(c)} in ${b.slug} isn't on the branch (${short(base)}..${short(head)})`);
      if (owner.has(c)) throw new Error(`${short(c)} is in both ${owner.get(c)} and ${b.slug}`);
      owner.set(c, b.slug);
    }
  }
  const unclaimed = commits.filter((c) => !owner.has(c));
  if (unclaimed.length) throw new Error(`Commits in no bundle: ${unclaimed.map(short).join(" ")}`);

  const touched = new Map<string, string[]>();
  for (const c of commits) touched.set(c, git(repo, ["diff-tree", "--no-commit-id", "--name-only", "-r", c]).split("\n").filter(Boolean));

  let groups: Group[] = options.bundles
    .filter((b) => b.commits.length)
    .map((b) => ({ slugs: [b.slug], commits: [...b.commits].sort((x, y) => index.get(x)! - index.get(y)!), bundles: [b], mergedBecause: [] }))
    .sort((a, b) => index.get(a.commits[0]!)! - index.get(b.commits[0]!)!);

  const submodules = options.submodules ?? {};
  const work = mkdtempSync(path.join(tmpdir(), "saf-squash-"));
  const msgFile = `${work}.msg`;
  git(repo, ["worktree", "add", "--detach", "--quiet", work, base]);
  const tried = new Set<string>();
  const notes: string[] = [];
  try {
    const gitlink = (rev: string, p: string): string | null => {
      const line = spawnSync("git", ["ls-tree", rev, "--", p], { cwd: work, encoding: "utf8" }).stdout.trim();
      const m = /^160000 commit ([0-9a-f]+)\t/.exec(line);
      return m ? m[1]! : null;
    };
    // The later of two pointers in the submodule's squashed order (an
    // unmapped one, e.g. from before the branch, counts as earliest).
    const later = (p: string, a: string | null, b: string): string => {
      const order = submodules[p]!.order;
      return a && order.indexOf(a) > order.indexOf(b) ? a : b;
    };
    const mapped = (p: string, old: string): string => submodules[p]!.includes[old] ?? old;
    const setGitlink = (p: string, hash: string) => git(work, ["update-index", "--cacheinfo", `160000,${hash},${p}`]);

    let lastAsBranchTree: string | null = null;
    const attempt = (): Attempt => {
      lastAsBranchTree = null;
      git(work, ["checkout", "--quiet", "--force", "--detach", base]);
      git(work, ["clean", "-fdq"]);
      const made: (string | null)[] = [];
      for (const [gi, group] of groups.entries()) {
        const groupStart = Object.fromEntries(Object.keys(submodules).map((p) => [p, gitlink("HEAD", p)]));
        for (const c of group.commits) {
          const before = Object.fromEntries(Object.keys(submodules).map((p) => [p, gitlink("HEAD", p)]));
          const picked = gitOk(work, ["cherry-pick", "--no-commit", c]);
          if (!picked) {
            const files = git(work, ["diff", "--name-only", "--diff-filter=U"]).split("\n").filter(Boolean);
            const onlyGitlinks = files.length > 0 && files.every((f) => f in submodules);
            if (!onlyGitlinks) {
              git(work, ["reset", "--quiet", "--hard"]);
              gitOk(work, ["cherry-pick", "--quit"]);
              if (gi < groups.length - 1) return { ok: false, group: gi, commit: c, files };
              // The last group is whatever brings the tree to the branch's
              // (which the result must equal anyway): its commits don't
              // replay on the base, e.g. ones from before main was merged in
              // that the merge reconciled with main.
              git(work, ["reset", "--quiet", "--hard", "HEAD"]);
              git(work, ["read-tree", "--reset", "-u", head]);
              for (const p of Object.keys(submodules)) {
                const want = gitlink(head, p);
                if (want) setGitlink(p, later(p, groupStart[p] ?? null, mapped(p, want)));
              }
              lastAsBranchTree = `${group.slugs.join("+")}: ${short(c)} doesn't replay on the base (${files.slice(0, 3).join(", ")}), so its commit is the branch's tree`;
              break;
            }
          }
          // Point each submodule this commit moved at its squashed equivalent,
          // never backwards.
          for (const p of Object.keys(submodules)) {
            const target = gitlink(c, p);
            if (target && target !== gitlink(`${c}^`, p)) setGitlink(p, later(p, before[p] ?? null, mapped(p, target)));
          }
          gitOk(work, ["cherry-pick", "--quit"]);
        }
        const changed = !gitOk(work, ["diff", "--cached", "--quiet", "HEAD"]);
        if (!changed) {
          made.push(null);
          continue;
        }
        writeFileSync(msgFile, commitMessage(repo, group));
        // --no-verify: every commit's content already passed the hooks.
        execFileSync("git", ["commit", "--quiet", "--no-verify", "--cleanup=verbatim", "-F", msgFile], {
          cwd: work,
          env: identityEnv(repo, group),
          stdio: "ignore",
        });
        made.push(git(work, ["rev-parse", "HEAD"]));
      }
      return { ok: true, commits: made };
    };

    // The code must be the branch's, exactly (submodule pointers mapped).
    const exclude = Object.keys(submodules).map((p) => `:(exclude)${p}`);
    const differingFiles = (): string[] =>
      git(work, ["diff", "--name-only", "HEAD", head, "--", ".", ...exclude]).split("\n").filter(Boolean);
    const merge = (a: Group, b: Group, why: string) => {
      const merged: Group = {
        slugs: [...a.slugs, ...b.slugs].sort((x, y) => firstIndexOf(x) - firstIndexOf(y)),
        commits: [...a.commits, ...b.commits].sort((x, y) => index.get(x)! - index.get(y)!),
        bundles: [...a.bundles, ...b.bundles].sort((x, y) => index.get(x.commits[0]!)! - index.get(y.commits[0]!)!),
        mergedBecause: [...a.mergedBecause, ...b.mergedBecause, why],
      };
      const at = Math.min(groups.indexOf(a), groups.indexOf(b));
      groups = groups.filter((g) => g !== a && g !== b);
      groups.splice(at, 0, merged);
    };

    let result: Attempt;
    for (;;) {
      log(`Trying: ${groups.map((g) => g.slugs.join("+")).join(" → ")}`);
      result = attempt();
      if (result.ok) {
        const files = differingFiles();
        if (!files.length) break;
        // Every commit applied, but not to the branch's tree: two bundles
        // change the same lines in ways that only add up in the branch's
        // order (one adds a line a later commit removes). The bundle whose
        // commit came first on the branch goes first; if it already does,
        // they become one commit.
        const touching = (g: Group) => g.commits.filter((c) => touched.get(c)!.some((f) => files.includes(f)));
        const involved = groups
          .filter((g) => touching(g).length)
          .sort((a, b) => Math.min(...touching(a).map((c) => index.get(c)!)) - Math.min(...touching(b).map((c) => index.get(c)!)));
        if (involved.length < 2) throw new Error("The squashed tree differs from the branch's; nothing written");
        const [first, second] = [involved[0]!, involved[1]!];
        const why = `${first.slugs.join("+")} and ${second.slugs.join("+")} both change ${files.slice(0, 3).join(", ")}${files.length > 3 ? ", …" : ""}, and only add up in the branch's order`;
        const key = [...first.slugs, "|", ...second.slugs].sort().join(",");
        if (groups.indexOf(first) > groups.indexOf(second) && !tried.has(key)) {
          tried.add(key);
          log(`  ${files.join(", ")} came out unlike the branch's; trying ${first.slugs.join("+")} before ${second.slugs.join("+")}`);
          groups = groups.filter((g) => g !== first);
          groups.splice(groups.indexOf(second), 0, first);
          continue;
        }
        log(`  ${files.join(", ")} came out unlike the branch's in either order; merging ${first.slugs.join("+")} and ${second.slugs.join("+")}`);
        merge(first, second, why);
        continue;
      }
      const { group: gi, commit, files } = result;
      const failed = groups[gi]!;
      // The bundle that must come first: a later one whose earlier commit
      // touched what conflicted.
      let partner = groups.findIndex(
        (g, j) => j > gi && g.commits.some((c) => index.get(c)! < index.get(commit)! && touched.get(c)!.some((f) => files.includes(f))),
      );
      if (partner < 0) partner = gi + 1 < groups.length ? gi + 1 : gi - 1;
      if (partner < 0) throw new Error(`${short(commit)} doesn't apply on its own (${files.join(", ")})`);
      const other = groups[partner]!;
      const key = [...failed.slugs, "|", ...other.slugs].sort().join(",");
      const why = `${failed.slugs.join("+")} and ${other.slugs.join("+")} both change ${files.slice(0, 3).join(", ")}${files.length > 3 ? ", …" : ""}`;
      if (partner > gi && !tried.has(key)) {
        tried.add(key);
        log(`  ${short(commit)} (${failed.slugs.join("+")}) conflicts in ${files.join(", ")}; trying ${other.slugs.join("+")} first`);
        groups = [...groups.slice(0, gi), other, ...groups.slice(gi).filter((g) => g !== other)];
        continue;
      }
      log(`  Both orders conflict; merging ${failed.slugs.join("+")} and ${other.slugs.join("+")}`);
      merge(failed, other, why);
    }

    if (lastAsBranchTree) notes.push(lastAsBranchTree);

    function firstIndexOf(slug: string): number {
      const b = options.bundles.find((x) => x.slug === slug)!;
      return Math.min(...b.commits.map((c) => index.get(c)!));
    }

    const tip = git(work, ["rev-parse", "HEAD"]);
    for (const p of Object.keys(submodules)) {
      const want = gitlink(head, p);
      const got = gitlink(tip, p);
      if (want && got !== mapped(p, want)) throw new Error(`${p} points at ${got} instead of ${mapped(p, want)}; nothing written`);
    }

    const out: SquashGroup[] = groups.map((g, i) => ({
      slugs: g.slugs,
      commits: g.commits,
      commit: result.ok ? result.commits[i]! : null,
      mergedBecause: g.mergedBecause,
    }));
    const mapping: Record<string, string> = {};
    let last = base;
    for (const g of out) {
      if (g.commit) last = g.commit;
      else notes.push(`${g.slugs.join("+")}: its changes cancel out, so it has no commit`);
      for (const c of g.commits) mapping[c] = g.commit ?? last;
    }
    // Each old commit → the first squashed commit containing it and everything before it.
    const position = new Map(out.map((g, i) => [g, i]));
    const includes: Record<string, string> = {};
    let latest = -1;
    // Skipped merges too (a superproject may point at one): each maps to
    // the squashed commit containing everything before it.
    for (const c of git(repo, ["rev-list", "--reverse", `${base}..${head}`]).split("\n").filter(Boolean)) {
      const g = out.find((x) => x.commits.includes(c));
      if (g) latest = Math.max(latest, position.get(g)!);
      let k = latest;
      while (k >= 0 && !out[k]!.commit) k--;
      includes[c] = k >= 0 ? out[k]!.commit! : base;
    }
    git(repo, ["branch", "--force", options.branch, tip]);
    return {
      branch: options.branch,
      tip,
      groups: out,
      mapping,
      submoduleMap: { includes, order: out.map((g) => g.commit).filter((c): c is string => !!c) },
      notes,
    };
  } finally {
    rmSync(msgFile, { force: true });
    gitOk(repo, ["worktree", "remove", "--force", work]);
    rmSync(work, { recursive: true, force: true });
  }
}

/**
 * The narrative with each bundle's `Commits:` paragraph pointing at its
 * squashed commit (merged bundles share one).
 */
export function rewriteNarrativeCommits(markdown: string, groups: SquashGroup[]): string {
  const bySlug = new Map<string, string | null>();
  for (const g of groups) for (const s of g.slugs) bySlug.set(s, g.commit);
  const lines = markdown.split("\n");
  const out: string[] = [];
  let slug: string | null = null;
  let sawBody = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const heading = /^##\s+(Feature|Fix|Refactor|Chore):\s*(.+?)(?:\s*\{#([a-z0-9-]+)\})?\s*$/i.exec(line);
    if (heading) {
      slug = heading[3] ?? heading[2]!.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      sawBody = false;
      out.push(line);
      continue;
    }
    if (slug && !sawBody && /^commits:/i.test(line)) {
      const commit = bySlug.get(slug);
      if (commit) out.push(`Commits: ${short(commit)}`);
      // Drop the rest of the old paragraph.
      while (i + 1 < lines.length && lines[i + 1]!.trim()) i++;
      sawBody = true;
      if (!commit && lines[i + 1] !== undefined) i++;
      continue;
    }
    if (line.trim()) sawBody = true;
    out.push(line);
  }
  return out.join("\n");
}

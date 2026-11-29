/**
 * The narrative's authoring format: markdown an author (person or agent)
 * writes by hand, and that renders back to a PR description.
 *
 * ```md
 * # Make SAF products easy to maintain
 *
 * Overview: the branch's purpose and how the bundles serve it.
 *
 * ## Feature: Product analytics {#analytics}
 *
 * Commits: 0b388a72 058a90d6
 *   34b8eee2
 *
 * What it does and why.
 * ```
 *
 * Bundle headings are `## <Feature|Fix|Refactor|Chore>: <title> {#slug}`
 * (slug optional; derived from the title). The `Commits:` paragraph lists
 * hash prefixes, separated by spaces or commas, until a blank line.
 */
import type { ReviewBundleKind, ReviewNarrativeDocument } from "@saflib/dev-site-db/types";

export interface ParsedNarrative {
  document: ReviewNarrativeDocument;
  problems: string[];
}

const KINDS: Record<string, ReviewBundleKind> = { feature: "feature", fix: "fix", refactor: "refactor", chore: "chore" };

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseNarrative(markdown: string): ParsedNarrative {
  const problems: string[] = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let title = "";
  const overview: string[] = [];
  const bundles: ReviewNarrativeDocument["bundles"] = [];
  let current: { kind: ReviewBundleKind; title: string; slug: string; commits: string[]; body: string[]; inCommits: boolean } | null = null;

  const finish = () => {
    if (!current) return;
    bundles.push({
      slug: current.slug,
      kind: current.kind,
      title: current.title,
      summary: current.body.join("\n").trim(),
      commits: current.commits,
    });
  };

  for (const [i, line] of lines.entries()) {
    const h1 = /^# (.+)$/.exec(line);
    if (h1 && !title && !current) {
      title = h1[1]!.trim();
      continue;
    }
    const h2 = /^## (.+)$/.exec(line);
    if (h2) {
      finish();
      const m = /^(\w+):\s*(.+?)(?:\s*\{#([a-z0-9-]+)\})?\s*$/.exec(h2[1]!);
      const kind = m ? KINDS[m[1]!.toLowerCase()] : undefined;
      if (!m || !kind) {
        problems.push(`Line ${i + 1}: bundle headings look like "## Feature: Title {#slug}" (Feature, Fix, Refactor or Chore)`);
        current = null;
        continue;
      }
      current = { kind, title: m[2]!, slug: m[3] ?? slugify(m[2]!), commits: [], body: [], inCommits: false };
      continue;
    }
    if (!current) {
      overview.push(line);
      continue;
    }
    const commitsLine = /^commits:\s*(.*)$/i.exec(line);
    if (commitsLine && current.commits.length === 0 && current.body.every((l) => !l.trim())) {
      current.inCommits = true;
      current.commits.push(...commitsLine[1]!.split(/[\s,]+/).filter(Boolean));
      continue;
    }
    if (current.inCommits) {
      if (!line.trim()) {
        current.inCommits = false;
      } else {
        current.commits.push(...line.split(/[\s,]+/).filter(Boolean));
        continue;
      }
    }
    current.body.push(line);
  }
  finish();

  const slugs = new Set<string>();
  for (const b of bundles) {
    if (slugs.has(b.slug)) problems.push(`Two bundles share the slug "${b.slug}"`);
    slugs.add(b.slug);
    for (const c of b.commits) if (!/^[0-9a-f]{4,40}$/i.test(c)) problems.push(`"${c}" in ${b.slug} isn't a commit hash`);
  }
  if (!title) problems.push('Start with a "# Title" line');
  return { document: { title, overview: overview.join("\n").trim(), bundles }, problems };
}

const KIND_LABELS: Record<ReviewBundleKind, string> = { feature: "Feature", fix: "Fix", refactor: "Refactor", chore: "Chore" };

/** Back to the authoring format (hashes shortened). */
export function renderNarrative(doc: ReviewNarrativeDocument): string {
  const parts = [`# ${doc.title}`, "", doc.overview, ""];
  for (const b of doc.bundles) {
    parts.push(`## ${KIND_LABELS[b.kind]}: ${b.title} {#${b.slug}}`, "");
    if (b.commits.length) parts.push(`Commits: ${b.commits.map((c) => c.slice(0, 8)).join(" ")}`, "");
    if (b.summary) parts.push(b.summary, "");
  }
  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/**
 * Resolve hash prefixes to the branch's commits. Unknown or ambiguous
 * prefixes are problems; commits no bundle claims are returned as unassigned.
 */
export function resolveBundleCommits(
  doc: ReviewNarrativeDocument,
  branchCommits: string[],
): { document: ReviewNarrativeDocument; problems: string[]; unassigned: string[] } {
  const problems: string[] = [];
  const claimed = new Set<string>();
  const bundles = doc.bundles.map((b) => {
    const commits: string[] = [];
    for (const prefix of b.commits) {
      const hits = branchCommits.filter((h) => h.startsWith(prefix.toLowerCase()));
      if (hits.length === 1) {
        if (!commits.includes(hits[0]!)) commits.push(hits[0]!);
        claimed.add(hits[0]!);
      } else {
        problems.push(hits.length ? `${prefix} (in ${b.slug}) matches several commits` : `${prefix} (in ${b.slug}) isn't a commit on this branch`);
      }
    }
    // Keep branch order (oldest first).
    commits.sort((x, y) => branchCommits.indexOf(x) - branchCommits.indexOf(y));
    return { ...b, commits };
  });
  return { document: { ...doc, bundles }, problems, unassigned: branchCommits.filter((h) => !claimed.has(h)) };
}

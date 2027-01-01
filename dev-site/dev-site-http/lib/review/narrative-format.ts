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
 * (slug optional; derived from the title). The `Commits:` paragraph (usually
 * first, but any paragraph of the bundle) lists hash prefixes, separated by
 * spaces or commas, until a blank line. A commit
 * can also claim its bundle itself, with a `Bundle: <slug>` trailer in its
 * message (see {@link claimByTrailers}); then the narrative needn't list it.
 *
 * Questions for the reviewer come after a bundle's summary, each a
 * `### Question: <prompt> {#id}` heading (id optional) followed by optional
 * context and, for multiple choice, options; exactly one is checked, the
 * state the branch is in now. A question without options is free-form; a
 * `Current:` line says how it was settled.
 *
 * ```md
 * ### Question: Should the seal route always be mounted? {#seal-mount}
 *
 * It used to exist only when sealing was set up.
 *
 * - [x] Always mount it; 404 when sealing isn't set up {#always}
 * - [ ] Mount it only when sealing is set up
 * ```
 */
import type { ReviewBundleKind, ReviewNarrativeDocument, ReviewQuestionDefinition } from "@saflib/dev-site-db/types";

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

const QUESTION_HEADING = /^###\s+Question:\s*(.+?)(?:\s*\{#([a-z0-9-]+)\})?\s*$/i;
const OPTION_LINE = /^\s*[-*]\s+\[( |x|X)\]\s+(.+?)(?:\s*\{#([a-z0-9-]+)\})?\s*$/;
const CURRENT_LINE = /^current:\s*(.*)$/i;

/** A bundle's body: its summary, then any `### Question:` blocks. */
function parseBundleBody(
  body: string[],
  slug: string,
): { summary: string; questions: ReviewQuestionDefinition[]; problems: string[] } {
  const problems: string[] = [];
  const summary: string[] = [];
  const questions: ReviewQuestionDefinition[] = [];
  let q: { prompt: string; id: string; context: string[]; options: ReviewQuestionDefinition["options"]; current: string[] | null } | null = null;
  let inCurrent = false;
  const finishQuestion = () => {
    if (!q) return;
    const where = `question "${q.id}" in ${slug}`;
    const checked = q.options.filter((o) => o.current).length;
    if (q.options.length && checked !== 1) problems.push(`${where}: check exactly one option ("- [x]"), the state the branch is in now`);
    if (q.options.length && q.current) problems.push(`${where}: "Current:" is for free-form questions; check an option instead`);
    const optionIds = new Set<string>();
    for (const o of q.options) {
      if (optionIds.has(o.id)) problems.push(`${where}: two options share the id "${o.id}"`);
      optionIds.add(o.id);
    }
    if (questions.some((other) => other.id === q!.id)) problems.push(`Two questions in ${slug} share the id "${q.id}"`);
    const current = q.current ? q.current.join("\n").trim() : "";
    questions.push({
      id: q.id,
      prompt: q.prompt,
      context: q.context.join("\n").trim(),
      options: q.options,
      current_text: current || null,
    });
    q = null;
  };
  for (const line of body) {
    const heading = QUESTION_HEADING.exec(line);
    if (heading) {
      finishQuestion();
      q = { prompt: heading[1]!.trim(), id: heading[2] ?? slugify(heading[1]!), context: [], options: [], current: null };
      inCurrent = false;
      continue;
    }
    if (!q) {
      summary.push(line);
      continue;
    }
    const option = OPTION_LINE.exec(line);
    if (option) {
      q.options.push({ id: option[3] ?? slugify(option[2]!), label: option[2]!.trim(), current: option[1] !== " " });
      continue;
    }
    const currentLine = CURRENT_LINE.exec(line);
    if (currentLine && !q.current) {
      q.current = [currentLine[1]!];
      inCurrent = true;
      continue;
    }
    // The Current: paragraph runs to the next blank line.
    if (inCurrent && line.trim()) {
      q.current!.push(line);
      continue;
    }
    inCurrent = false;
    q.context.push(line);
  }
  finishQuestion();
  return { summary: summary.join("\n").trim(), questions, problems };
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
    const { summary, questions, problems: questionProblems } = parseBundleBody(current.body, current.slug);
    problems.push(...questionProblems);
    bundles.push({
      slug: current.slug,
      kind: current.kind,
      title: current.title,
      summary,
      commits: current.commits,
      questions,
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
    // Anywhere in the bundle, as long as it starts a paragraph (first one wins).
    const paragraphStart = !current.body.length || !current.body[current.body.length - 1]!.trim();
    if (commitsLine && current.commits.length === 0 && paragraphStart) {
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

/** One question in the authoring format. */
export function renderQuestion(q: ReviewQuestionDefinition): string[] {
  const lines = [`### Question: ${q.prompt} {#${q.id}}`, ""];
  if (q.context) lines.push(q.context, "");
  for (const o of q.options) lines.push(`- [${o.current ? "x" : " "}] ${o.label} {#${o.id}}`);
  if (q.current_text) lines.push(`Current: ${q.current_text}`);
  return lines;
}

/** What {@link renderNarrative} writes: a narrative, or what's known of one. */
interface RenderedNarrative extends Pick<ReviewNarrativeDocument, "title" | "overview"> {
  bundles: Array<Omit<ReviewNarrativeDocument["bundles"][number], "kind"> & { kind: ReviewBundleKind | null }>;
}

/** Back to the authoring format (hashes shortened). A bundle of an unknown kind has only its title. */
export function renderNarrative(doc: RenderedNarrative): string {
  const parts = [`# ${doc.title}`, "", doc.overview, ""];
  for (const b of doc.bundles) {
    parts.push(`## ${b.kind ? `${KIND_LABELS[b.kind]}: ` : ""}${b.title} {#${b.slug}}`, "");
    if (b.commits.length) parts.push(`Commits: ${b.commits.map((c) => c.slice(0, 8)).join(" ")}`, "");
    if (b.summary) parts.push(b.summary, "");
    for (const q of b.questions ?? []) parts.push(...renderQuestion(q), "");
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

/** Summary of a bundle only commit trailers name, until the narrative gets it. */
export const TRAILER_STUB_SUMMARY =
  "_No summary yet: commits claim this bundle with a `Bundle:` trailer, but the narrative doesn't have it. Add it to the narrative._";

/**
 * Add the commits that claim a bundle with a `Bundle: <slug>` trailer.
 * A commit the narrative lists stays where it's listed. A trailer naming a
 * bundle the narrative doesn't have makes a stub bundle (a chore titled by
 * its slug) holding those commits, so they show up waiting for a summary.
 */
export function claimByTrailers(
  doc: ReviewNarrativeDocument,
  branchCommits: string[],
  trailers: Map<string, string>,
): { document: ReviewNarrativeDocument; stubs: string[] } {
  const claimed = new Set(doc.bundles.flatMap((b) => b.commits));
  const bundles = doc.bundles.map((b) => ({ ...b, commits: [...b.commits] }));
  const stubs: string[] = [];
  for (const hash of branchCommits) {
    const slug = trailers.get(hash);
    if (!slug || claimed.has(hash)) continue;
    let bundle = bundles.find((b) => b.slug === slug);
    if (!bundle) {
      bundle = { slug, kind: "chore", title: slug, summary: TRAILER_STUB_SUMMARY, commits: [] };
      bundles.push(bundle);
      stubs.push(slug);
    }
    bundle.commits.push(hash);
    claimed.add(hash);
  }
  for (const b of bundles) b.commits.sort((x, y) => branchCommits.indexOf(x) - branchCommits.indexOf(y));
  return { document: { ...doc, bundles }, stubs };
}

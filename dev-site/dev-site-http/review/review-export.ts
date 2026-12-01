/**
 * The branch review as markdown for a PR comment: the narrative's overview,
 * then each feature, fix or refactoring with its summary and the commits it
 * claims (in a collapsible list), and any commits no bundle claims.
 */

export interface ExportBundle {
  kind: string;
  title: string;
  summary: string;
  commits: string[];
}

export interface ExportInput {
  title: string;
  overview: string;
  bundles: ExportBundle[];
  /** Branch commits, oldest first, for subjects. */
  commits: Array<{ hash: string; subject: string }>;
  unassigned: string[];
}

const KIND_LABELS: Record<string, string> = { feature: "Feature", fix: "Fix", refactor: "Refactor", chore: "Chore" };

/**
 * Join hard-wrapped lines: PR comments render a single newline as a line
 * break. Paragraphs become one line; a list item's continuation lines join
 * the item; code blocks are left alone.
 */
export function unwrap(markdown: string): string {
  const out: string[] = [];
  let inCode = false;
  for (const line of markdown.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inCode = !inCode;
      out.push(line);
      continue;
    }
    const prev = out[out.length - 1];
    const startsBlock = /^\s*([-*+]|\d+\.)\s/.test(line) || /^#{1,6}\s/.test(line) || line.trim() === "" || line.startsWith("|");
    const prevOpen = prev !== undefined && prev.trim() !== "" && !prev.trimStart().startsWith("```") && !/^#{1,6}\s/.test(prev) && !prev.startsWith("|");
    if (!inCode && !startsBlock && prevOpen) {
      out[out.length - 1] = `${prev} ${line.trim()}`;
    } else {
      out.push(line);
    }
  }
  return out.join("\n");
}

export function renderReviewExport(input: ExportInput): string {
  const subject = new Map(input.commits.map((c) => [c.hash, c.subject]));
  const commitLine = (hash: string) => `- \`${hash.slice(0, 8)}\` ${subject.get(hash) ?? ""}`.trimEnd();
  const out: string[] = [`# ${input.title}`, "", unwrap(input.overview.trim())];
  for (const b of input.bundles) {
    out.push("", `## ${KIND_LABELS[b.kind] ?? b.kind}: ${b.title}`, "");
    if (b.summary.trim()) out.push(unwrap(b.summary.trim()), "");
    out.push(
      `<details><summary>${b.commits.length} commit${b.commits.length === 1 ? "" : "s"}</summary>`,
      "",
      ...b.commits.map(commitLine),
      "",
      "</details>",
    );
  }
  if (input.unassigned.length) {
    out.push("", "## Not in a bundle yet", "", ...input.unassigned.map(commitLine));
  }
  return out.join("\n") + "\n";
}

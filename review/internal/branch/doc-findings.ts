/**
 * Where a branch's docs fall short. Interface details belong in doc comments,
 * which `saf-docs generate` turns into the reference (`docs/ref/`); written
 * docs give high-level guidance and link to the reference. So:
 *
 * - a public symbol without a doc comment is a gap (it's blank in the reference);
 * - the reference must have been regenerated after the last public change in
 *   the branch (judged by commit order, so a later commit can't hide behind an
 *   earlier regeneration);
 * - written docs are flagged only when they still mention a removed symbol, when
 *   a new package has none, or when they don't link to the reference.
 */
import type { Candidate } from "./side.ts";
import type { ReviewItem } from "#branch/types.ts";

/** The declared name an item id ends with. */
function symbolName(item: ReviewItem): string {
  return item.id.slice(item.id.lastIndexOf(":") + 1);
}

/** Whether markdown mentions `name` in code (backticks). */
export function mentions(markdown: string, name: string): boolean {
  if (name.length < 3 || name === "default") return false;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("`[^`\\n]*\\b" + escaped + "\\b[^`\\n]*`").test(markdown);
}

export interface DocFindingOptions {
  /** Shared docs outside the package (its feature's `docs/`): head texts, and which changed. */
  shared?: { docs: Candidate[]; changed: Set<string> };
  /** Branch commit → position (oldest first), and subjects for messages. */
  commitOrder?: Map<string, number>;
  commitSubject?: Map<string, string>;
  isNewPackage?: boolean;
  /** Removed in the branch: nothing at head to document. */
  isRemoved?: boolean;
  /**
   * A template package (the product template, copied into new products): it
   * doesn't carry a generated reference, so only doc comments are checked.
   */
  isTemplate?: boolean;
  /**
   * A spec or objects package: its OpenAPI files are its documentation, so it
   * has no generated reference and needs no written overview.
   */
  isSpec?: boolean;
}

const lastIndex = (commits: string[] | undefined, order: Map<string, number>) =>
  Math.max(-1, ...(commits ?? []).map((h) => order.get(h) ?? -1));

/** Sets `doc_findings` on the package's public export items; returns the package-level findings. */
export function applyDocFindings(items: ReviewItem[], headDocs: Candidate[], options: DocFindingOptions = {}): string[] {
  const order = options.commitOrder ?? new Map<string, number>();
  const written = [...headDocs.filter((d) => d.side.kind !== "generated"), ...(options.shared?.docs ?? [])];
  const hasReference = headDocs.some((d) => d.side.kind === "generated");
  const publicChanges = items.filter((i) => i.kind === "export" && i.section === "interface" && i.after?.kind !== "table");

  for (const item of publicChanges) {
    const findings: string[] = [];
    // Vue components and their props document themselves in the SFC, not JSDoc.
    const sfc = ["component", "prop", "emit", "model"].includes(item.after?.kind ?? "");
    if (!sfc && item.change !== "removed" && item.change !== "moved" && !item.after?.doc && (item.change === "added" || item.changed.includes("contract"))) {
      findings.push("No doc comment, so it's blank in the reference docs");
    }
    if (item.change === "removed") {
      const stale = written.filter((d) => mentions(d.side.body ?? "", symbolName(item)));
      if (stale.length) findings.push(`Written docs still mention it: ${stale.map((d) => d.name).join(", ")}`);
    }
    if (findings.length) item.doc_findings = findings;
  }

  const pkg: string[] = [];
  if (options.isRemoved) return pkg;
  // What the reference shows: an export added or removed, or its signature,
  // doc comment or entry points changed. A body-only edit doesn't move it.
  const changes = publicChanges.filter((i) => i.change !== "moved" && (i.change !== "changed" || i.changed.some((c) => c !== "location")));
  // Only a package that keeps reference docs is held to keeping them current:
  // one that has none (common in products) isn't asked to start on first touch.
  if (changes.length && !options.isTemplate && !options.isSpec && hasReference) {
    // The reference must postdate the last public change in the branch.
    const refItems = items.filter((i) => i.kind === "doc" && (i.after ?? i.before)?.kind === "generated");
    const lastRef = Math.max(-1, ...refItems.map((i) => lastIndex(i.commits, order)));
    let latest: ReviewItem | undefined;
    let latestIdx = -1;
    for (const i of changes) {
      const idx = lastIndex(i.commits, order);
      if (idx > latestIdx) [latest, latestIdx] = [i, idx];
    }
    if (latest && latestIdx > lastRef) {
      const hash = latest.commits?.find((h) => order.get(h) === latestIdx);
      const subject = hash ? options.commitSubject?.get(hash) : undefined;
      pkg.push(
        lastRef < 0
          ? "Reference docs weren't regenerated after its public interface changed: run `npm exec saf-docs generate`"
          : `Reference docs are older than the last public change (${latest.name}${subject ? `, in "${subject}"` : ""}): run \`npm exec saf-docs generate\``,
      );
    }
  }
  if (options.isNewPackage && !options.isSpec && !written.length) pkg.push("New package with no written overview (docs/01-overview.md, linking to the reference)");
  // Link to docs/ref when there is one; a package with only generated CLI,
  // env or workflow docs (a bin-only package) links to those instead.
  const hasRefDir = headDocs.some((d) => d.side.kind === "generated" && /\/docs\/ref\//.test(d.side.file_path ?? ""));
  const refLink = hasRefDir ? /\]\((\.\/)?ref\// : /\]\((\.\/)?(ref|cli|env|workflows)\//;
  if (hasReference && headDocs.some((d) => d.side.kind !== "generated") && !headDocs.some((d) => d.side.kind !== "generated" && refLink.test(d.side.body ?? ""))) {
    pkg.push(hasRefDir ? "Written docs don't link to the reference docs (docs/ref)" : "Written docs don't link to the generated docs (docs/cli, env or workflows)");
  }
  return pkg;
}

/**
 * Where a branch's docs fall short, per public symbol and per package:
 * judged on the branch's own changes, so each review flags its own gaps
 * (an earlier docs update doesn't cover a later interface change).
 */
import type { Candidate } from "./side.ts";
import type { ReviewItem } from "./types.ts";

/** The declared name an item id ends with. */
function symbolName(item: ReviewItem): string {
  return item.id.slice(item.id.lastIndexOf(":") + 1);
}

/** Whether markdown mentions `name` as code (backticks) or a whole word in a code-ish spot. */
export function mentions(markdown: string, name: string): boolean {
  if (name.length < 3 || name === "default") return false;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("`[^`\\n]*\\b" + escaped + "\\b[^`\\n]*`").test(markdown);
}

/**
 * Sets `doc_findings` on the package's public export items and returns the
 * package-level findings.
 */
export function applyDocFindings(
  items: ReviewItem[],
  headDocs: Candidate[],
  /** Shared docs outside the package (its feature's `docs/`): head texts, and which changed in the branch. */
  shared: { docs: Candidate[]; changed: Set<string> } = { docs: [], changed: new Set() },
): string[] {
  const changedDocs = new Set([...items.filter((i) => i.kind === "doc").map((i) => i.after?.file_path ?? i.before?.file_path), ...shared.changed]);
  headDocs = [...headDocs, ...shared.docs];
  const publicChanges = items.filter((i) => i.kind === "export" && i.section === "interface" && i.after?.kind !== "table");
  for (const item of publicChanges) {
    const findings: string[] = [];
    const name = symbolName(item);
    // Vue components and their props document themselves in the SFC, not JSDoc.
    const sfc = ["component", "prop", "emit", "model"].includes(item.after?.kind ?? "");
    if (!sfc && item.change !== "removed" && item.change !== "moved" && !item.after?.doc && (item.change === "added" || item.changed.includes("contract"))) {
      findings.push("No doc comment");
    }
    const mentioning = headDocs.filter((d) => mentions(d.side.body ?? "", name));
    if (mentioning.length && !mentioning.some((d) => changedDocs.has(d.side.file_path))) {
      const where = mentioning.map((d) => d.name).join(", ");
      findings.push(item.change === "removed" ? `Docs still mention it: ${where}` : `Docs mention it but weren't updated: ${where}`);
    }
    if (findings.length) item.doc_findings = findings;
  }
  const pkg: string[] = [];
  const interfaceChanged = publicChanges.some((i) => i.change !== "moved");
  if (interfaceChanged && headDocs.length && changedDocs.size === 0) pkg.push("The public interface changed but none of the package's docs did");
  if (interfaceChanged && !headDocs.length) pkg.push("No written docs (README or docs/) for a package whose public interface changed");
  return pkg;
}

/**
 * Ties a package's tests and docs to the symbols they're about, so the review
 * can show them inside each symbol rather than in sections of their own:
 *
 * - a test item covers the export its behaviors point at;
 * - a generated reference page covers the export it's named after
 *   (`docs/ref/components/BuildChip.md` → `BuildChip.vue`);
 * - a changed written doc that mentions an export (in code) is listed on it.
 *
 * Whatever isn't tied stays in its section (Overview, Other tests).
 */
import { mentions } from "./doc-findings.ts";
import type { ReviewItem } from "#branch/types.ts";

/** The name a symbol goes by in docs: `BuildChip` for `BuildChip.vue`, the public name for an alias. */
export function symbolKey(item: ReviewItem): string {
  return item.name.replace(/\.vue$/, "").split(" (")[0]!.trim();
}

const isSymbol = (i: ReviewItem) =>
  i.kind === "export" && !i.parent && (i.section === "interface" || i.section === "internals") && (i.after ?? i.before)?.kind !== "table";
const docKind = (i: ReviewItem) => (i.after ?? i.before)?.kind;

export function linkRelated(items: ReviewItem[]): void {
  const symbols = items.filter(isSymbol);

  // Tests: through the behaviors already matched to each export.
  const tests = new Map<string, ReviewItem>();
  for (const t of items) if (t.kind === "test") tests.set(`${(t.after ?? t.before)?.file_path}\0${t.name}`, t);
  for (const s of symbols) {
    for (const b of s.behaviors ?? []) {
      const t = tests.get(`${b.file_path}\0${b.name}`);
      if (t && !t.covers) t.covers = s.id;
    }
  }

  // Generated reference pages: named after the symbol (public ones only).
  const publicByKey = new Map<string, ReviewItem[]>();
  for (const s of symbols) {
    // A reference page describes head, so only symbols that exist there (not a removed re-export of the same name).
    if (s.section !== "interface" || !s.after) continue;
    const k = symbolKey(s);
    publicByKey.set(k, [...(publicByKey.get(k) ?? []), s]);
  }
  for (const d of items) {
    if (d.kind !== "doc" || docKind(d) !== "generated") continue;
    const page = d.name.slice(d.name.lastIndexOf("/") + 1).replace(/\.md$/, "");
    const owners = page === "index" ? [] : (publicByKey.get(page) ?? []);
    if (owners.length === 1) d.covers = owners[0]!.id;
  }

  // Written docs (the package's own and shared ones) that mention a symbol.
  const written = items.filter((d) => d.kind === "doc" && docKind(d) !== "generated");
  for (const s of symbols) {
    const key = symbolKey(s);
    const hits = written.filter((d) => mentions(d.after?.body ?? "", key) || mentions(d.before?.body ?? "", key));
    if (hits.length) s.doc_mentions = hits.map((d) => d.id);
  }
}

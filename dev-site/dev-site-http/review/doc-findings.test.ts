import { describe, expect, it } from "vitest";
import { applyDocFindings, mentions } from "./doc-findings.ts";
import type { Candidate } from "./side.ts";
import type { ReviewItem, ReviewItemSide } from "./types.ts";

const side = (over: Partial<ReviewItemSide>): ReviewItemSide => ({
  file_path: "p/a.ts", line: 1, end_line: 1, title: "()", body: "()", doc: "Does a thing.", kind: "function", entry_points: ["."], fingerprint: "", ...over,
});
const exp = (name: string, change: ReviewItem["change"], over: Partial<ReviewItemSide> = {}, changed: string[] = []): ReviewItem => ({
  id: `export:p:${name}`, kind: "export", section: "interface", package_name: "p", name, change, changed,
  before: change === "added" ? null : side({}), after: change === "removed" ? null : side(over),
});
const doc = (path: string, body: string): Candidate => ({
  kind: "doc", section: "docs", name: path, primary: `doc:p:${path}`, fallback: `doc:p:${path}`, side: side({ file_path: `p/${path}`, title: path, body, doc: null, kind: null, entry_points: [] }),
});

describe("doc findings", () => {
  it("flags undocumented public additions and docs that mention a changed symbol without changing", () => {
    const items = [exp("runBackup", "added", { doc: null }), exp("listBackups", "changed", { body: "(x)" }, ["contract"]), exp("gone", "removed")];
    const pkg = applyDocFindings(items, [doc("docs/01-overview.md", "Use `listBackups(db)` and `gone()`.")]);
    expect(items.map((i) => [i.name, i.doc_findings])).toEqual([
      ["runBackup", ["No doc comment"]],
      ["listBackups", ["Docs mention it but weren't updated: docs/01-overview.md"]],
      ["gone", ["Docs still mention it: docs/01-overview.md"]],
    ]);
    expect(pkg).toEqual(["The public interface changed but none of the package's docs did"]);
  });

  it("is satisfied when the docs that mention it changed too", () => {
    const items: ReviewItem[] = [
      exp("listBackups", "changed", { body: "(x)" }, ["contract"]),
      { ...exp("x", "changed"), id: "doc:p:docs/01-overview.md", kind: "doc", section: "docs", name: "docs/01-overview.md", after: side({ file_path: "p/docs/01-overview.md" }) },
    ];
    expect(applyDocFindings(items, [doc("docs/01-overview.md", "Use `listBackups(db)`.")])).toEqual([]);
    expect(items[0]!.doc_findings).toBeUndefined();
  });

  it("matches code mentions, not prose", () => {
    expect(mentions("call `getBackup(id)` first", "getBackup")).toBe(true);
    expect(mentions("get a backup", "getBackup")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { applyDocFindings, mentions } from "./doc-findings.ts";
import type { Candidate } from "./side.ts";
import type { ReviewItem, ReviewItemSide } from "#branch/types.ts";

const side = (over: Partial<ReviewItemSide>): ReviewItemSide => ({
  file_path: "p/a.ts", line: 1, end_line: 1, title: "()", body: "()", doc: "Does a thing.", kind: "function", entry_points: ["."], fingerprint: "", ...over,
});
const exp = (name: string, change: ReviewItem["change"], commits: string[], over: Partial<ReviewItemSide> = {}, changed: string[] = []): ReviewItem => ({
  id: `export:p:${name}`, kind: "export", section: "interface", package_name: "p", name, change, changed, commits,
  before: change === "added" ? null : side({}), after: change === "removed" ? null : side(over),
});
const docItem = (path: string, commits: string[], generated = true): ReviewItem => ({
  id: `doc:p:${path}`, kind: "doc", section: "docs", package_name: "p", name: path, change: "changed", changed: ["contract"], commits,
  before: side({ file_path: `p/${path}`, kind: generated ? "generated" : "written" }), after: side({ file_path: `p/${path}`, kind: generated ? "generated" : "written" }),
});
const doc = (path: string, body: string, generated = false): Candidate => ({
  kind: "doc", section: "docs", name: path, primary: path, fallback: path,
  side: side({ file_path: `p/${path}`, title: path, body, doc: null, kind: generated ? "generated" : "written", entry_points: [] }),
});
const order = new Map(["c1", "c2", "c3"].map((h, i) => [h, i]));
const subjects = new Map([["c3", "Tweak listBackups"]]);

describe("doc findings", () => {
  it("flags a public change made after the reference was last regenerated, within one branch", () => {
    const items = [exp("runBackup", "added", ["c1"]), docItem("docs/ref/index.md", ["c2"]), exp("listBackups", "changed", ["c3"], { body: "(x)" }, ["contract"])];
    const pkg = applyDocFindings(items, [doc("docs/01-overview.md", "See [the reference](./ref/index.md)."), doc("docs/ref/index.md", "", true)], { commitOrder: order, commitSubject: subjects });
    expect(pkg).toEqual([
      'Reference docs are older than the last public change (listBackups, in "Tweak listBackups"): run `npm exec saf-docs generate`',
    ]);
  });

  it("is satisfied when the reference was regenerated after the last change", () => {
    const items = [exp("runBackup", "added", ["c1"]), docItem("docs/ref/index.md", ["c2"])];
    expect(applyDocFindings(items, [doc("docs/01-overview.md", "[ref](ref/index.md)"), doc("docs/ref/index.md", "", true)], { commitOrder: order })).toEqual([]);
  });

  it("asks for a reference when there is none, and doc comments for public symbols", () => {
    const items = [exp("runBackup", "added", ["c1"], { doc: null })];
    expect(applyDocFindings(items, [], { commitOrder: order })).toEqual(["No reference docs: run `npm exec saf-docs generate` in the package"]);
    expect(items[0]!.doc_findings).toEqual(["No doc comment, so it's blank in the reference docs"]);
  });

  it("doesn't ding written docs for interface changes; flags removed symbols they still mention, and missing links", () => {
    const items = [exp("gone", "removed", ["c1"]), exp("listBackups", "changed", ["c1"], { body: "(x)" }, ["contract"]), docItem("docs/ref/index.md", ["c2"])];
    const pkg = applyDocFindings(items, [doc("docs/01-overview.md", "Use `listBackups(db)`, not `gone()`."), doc("docs/ref/index.md", "", true)], { commitOrder: order });
    expect(items[0]!.doc_findings).toEqual(["Written docs still mention it: docs/01-overview.md"]);
    expect(items[1]!.doc_findings).toBeUndefined();
    expect(pkg).toEqual(["Written docs don't link to the reference docs (docs/ref)"]);
  });

  it("accepts a link to the CLI docs in a package with no docs/ref", () => {
    const cli = doc("docs/cli/tool.md", "", true);
    expect(applyDocFindings([], [doc("docs/01-overview.md", "See [cli](./cli/index.md)."), cli])).toEqual([]);
    expect(applyDocFindings([], [doc("docs/01-overview.md", "No links."), cli])).toEqual([
      "Written docs don't link to the generated docs (docs/cli, env or workflows)",
    ]);
  });

  it("still wants the docs/ref link when there is one", () => {
    const docs = [doc("docs/01-overview.md", "See [cli](./cli/index.md)."), doc("docs/cli/tool.md", "", true), doc("docs/ref/index.md", "", true)];
    expect(applyDocFindings([], docs)).toEqual(["Written docs don't link to the reference docs (docs/ref)"]);
  });

  it("asks new packages for a written overview", () => {
    expect(applyDocFindings([], [], { isNewPackage: true })).toEqual(["New package with no written overview (docs/01-overview.md, linking to the reference)"]);
  });

  it("skips the reference for removed and template packages", () => {
    const items = [exp("runBackup", "added", ["c1"])];
    expect(applyDocFindings(items, [], { commitOrder: order, isRemoved: true })).toEqual([]);
    expect(applyDocFindings(items, [], { commitOrder: order, isTemplate: true })).toEqual([]);
  });

  it("asks spec packages for neither a reference nor an overview: the spec is the docs", () => {
    const items = [exp("runBackup", "added", ["c1"])];
    expect(applyDocFindings(items, [], { commitOrder: order, isSpec: true, isNewPackage: true })).toEqual([]);
  });

  it("matches code mentions, not prose", () => {
    expect(mentions("call `getBackup(id)` first", "getBackup")).toBe(true);
    expect(mentions("get a backup", "getBackup")).toBe(false);
  });
});

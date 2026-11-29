import { describe, expect, it } from "vitest";
import { linkRelated, symbolKey } from "./related.ts";
import type { ReviewItem, ReviewItemSide } from "#branch/types.ts";

const side = (over: Partial<ReviewItemSide>): ReviewItemSide => ({
  file_path: "p/a.ts", line: 1, end_line: 1, title: "", body: "", doc: null, kind: "function", entry_points: ["."], fingerprint: "", ...over,
});
const item = (over: Partial<ReviewItem> & { id: string; kind: ReviewItem["kind"]; section: ReviewItem["section"]; name: string }, s: Partial<ReviewItemSide> = {}): ReviewItem => ({
  package_name: "p", change: "added", changed: [], before: null, after: side(s), ...over,
});

describe("linkRelated", () => {
  const chip = item({ id: "export:p:components/BuildChip.vue:default", kind: "export", section: "interface", name: "BuildChip.vue", behaviors: [{ name: "BuildChip > links", change: "added", file_path: "p/components/BuildChip.test.ts", line: 3 }] }, { kind: "component" });
  const fn = item({ id: "export:p:getBuild", kind: "export", section: "interface", name: "getBuild" });
  const prop = item({ id: "export:p:components/BuildChip.vue:repos", kind: "export", section: "interface", name: "BuildChip.vue › prop repos", parent: chip.id }, { kind: "prop" });
  const test = item({ id: "test:p:BuildChip > links", kind: "test", section: "behaviors", name: "BuildChip > links" }, { file_path: "p/components/BuildChip.test.ts" });
  const otherTest = item({ id: "test:p:wiring", kind: "test", section: "behaviors", name: "wiring" }, { file_path: "p/x.test.ts" });
  const ref = item({ id: "doc:p:docs/ref/components/BuildChip.md", kind: "doc", section: "docs", name: "docs/ref/components/BuildChip.md" }, { kind: "generated" });
  const refIndex = item({ id: "doc:p:docs/ref/index.md", kind: "doc", section: "docs", name: "docs/ref/index.md" }, { kind: "generated" });
  const overview = item({ id: "doc:p:docs/01-overview.md", kind: "doc", section: "docs", name: "docs/01-overview.md" }, { kind: "written", body: "Put `BuildChip` in the app bar; see `getBuild()`." });
  const removedAlias = item({ id: "export:p:BuildChip", kind: "export", section: "interface", name: "BuildChip", change: "removed", after: null });
  linkRelated([chip, removedAlias, fn, prop, test, otherTest, ref, refIndex, overview]);

  it("puts a symbol's tests and reference page under it", () => {
    expect(test.covers).toBe(chip.id);
    expect(ref.covers).toBe(chip.id);
  });

  it("leaves what it can't tie where it is", () => {
    expect(otherTest.covers).toBeUndefined();
    expect(refIndex.covers).toBeUndefined();
    expect(overview.covers).toBeUndefined();
  });

  it("lists the written docs that mention each symbol", () => {
    expect(chip.doc_mentions).toEqual([overview.id]);
    expect(fn.doc_mentions).toEqual([overview.id]);
    expect(prop.doc_mentions).toBeUndefined();
  });

  it("names symbols as docs do", () => {
    expect(symbolKey(chip)).toBe("BuildChip");
    expect(symbolKey(item({ id: "x", kind: "export", section: "interface", name: "listJobs (list)" }))).toBe("listJobs");
  });
});

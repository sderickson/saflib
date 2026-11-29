import { describe, expect, it } from "vitest";
import { detectMoves, diffPackage } from "./diff.ts";
import type { Candidate } from "./side.ts";
import type { ReviewItemSide } from "#branch/types.ts";

function side(over: Partial<ReviewItemSide>): ReviewItemSide {
  return { file_path: "p/a.ts", line: 1, end_line: 1, title: "()", body: "()", doc: null, kind: "function", entry_points: ["."], fingerprint: "", ...over };
}
function exp(name: string, file: string, over: Partial<ReviewItemSide> = {}): Candidate {
  return {
    kind: "export",
    section: over.entry_points?.length === 0 ? "internals" : "interface",
    name,
    primary: `export:p:${name}`,
    fallback: `export:p:${file}:${name}`,
    origin: { file, name },
    side: side({ file_path: file, ...over }),
  };
}

describe("diffPackage", () => {
  it("ignores a move between files and reports contract, doc and visibility changes", () => {
    const items = diffPackage(
      "p",
      [exp("moved", "p/a.ts"), exp("sig", "p/a.ts"), exp("doc", "p/a.ts"), exp("vis", "p/a.ts"), exp("gone", "p/a.ts")],
      [
        exp("moved", "p/b.ts"),
        exp("sig", "p/a.ts", { body: "(x: number)" }),
        exp("doc", "p/a.ts", { doc: "Now documented." }),
        exp("vis", "p/a.ts", { entry_points: [] }),
        exp("new", "p/a.ts"),
      ],
    );
    expect(items.map((i) => [i.id, i.change, i.changed.join(","), i.section])).toEqual([
      ["export:p:sig", "changed", "contract", "interface"],
      ["export:p:doc", "changed", "doc", "interface"],
      ["export:p:vis", "changed", "visibility", "interface"],
      ["export:p:new", "added", "", "interface"],
      ["export:p:gone", "removed", "", "interface"],
    ]);
  });

  it("falls back to the file for names that repeat in a package", () => {
    const items = diffPackage("p", [exp("default", "p/A.vue"), exp("default", "p/B.vue")], [exp("default", "p/A.vue"), exp("default", "p/B.vue", { body: "<div>" })]);
    expect(items.map((i) => i.id)).toEqual(["export:p:p/B.vue:default"]);
  });

  it("lists the tests covering an export, marking added and removed ones", () => {
    const test = (name: string): Candidate => ({
      kind: "test",
      section: "behaviors",
      name,
      primary: `test:p:${name}`,
      fallback: `test:p:${name}`,
      side: side({ file_path: "p/a.test.ts", title: name, body: null }),
      subject: { file: "p/a.ts", name: "sig" },
    });
    const items = diffPackage("p", [exp("sig", "p/a.ts"), test("sig > old"), test("sig > kept")], [exp("sig", "p/a.ts", { body: "(x)" }), test("sig > kept"), test("sig > new")]);
    const sig = items.find((i) => i.id === "export:p:sig")!;
    expect(sig.behaviors!.map((b) => `${b.change} ${b.name}`)).toEqual(["unchanged sig > kept", "added sig > new", "removed sig > old"]);
  });
});

describe("detectMoves", () => {
  it("pairs one removal with one identical addition in another package", () => {
    const removed = diffPackage("a", [exp("limiter", "a/x.ts")], []);
    const added = diffPackage("b", [], [exp("limiter", "b/y.ts")]);
    const all = [...removed, ...added];
    detectMoves(all);
    expect(all.map((i) => [i.package_name, i.change, i.moved_from ?? i.moved_to])).toEqual([
      ["a", "moved", "b"],
      ["b", "moved", "a"],
    ]);
  });

  it("pairs a same-named export whose contract changed in the move", () => {
    const all = [...diffPackage("a", [exp("limiter", "a/x.ts")], []), ...diffPackage("b", [], [exp("limiter", "b/y.ts", { body: "(store)" })])];
    detectMoves(all);
    expect(all.map((i) => [i.package_name, i.change, i.changed.join(",")])).toEqual([
      ["a", "moved", "contract"],
      ["b", "moved", "contract"],
    ]);
  });

  it("leaves ambiguous pairs alone", () => {
    const all = [...diffPackage("a", [exp("getClient", "a/x.ts")], []), ...diffPackage("c", [exp("getClient", "c/x.ts")], []), ...diffPackage("b", [], [exp("getClient", "b/y.ts")])];
    detectMoves(all);
    expect(all.every((i) => i.change !== "moved")).toBe(true);
  });
});

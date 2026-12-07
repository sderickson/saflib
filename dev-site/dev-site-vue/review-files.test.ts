import { describe, expect, it } from "vitest";
import { bundleFileEntries, fileFacts, testTree, isHiddenReference, routeGroups, routeRole, type BundleRoute, isGenerated, packageGroups, packageRelativePath, reviewMarkValue, type BundleFile } from "./review-files.ts";
import type { ReviewItem } from "./review-format.ts";

const file = (path: string, extra: Partial<BundleFile> = {}): BundleFile => ({
  path,
  status: "modified",
  added_lines: 1,
  removed_lines: 0,
  head_blob: "abc",
  package_name: "@x/a",
  package_directory: "a",
  package_kind: "lib",
  ...extra,
});
const item = (kind: ReviewItem["kind"], change: ReviewItem["change"], filePath: string, name = "n"): ReviewItem =>
  ({
    id: `${kind}:${name}:${filePath}`,
    kind,
    section: "interface",
    package_name: "@x/a",
    name,
    change,
    changed: [],
    before: null,
    after: { file_path: filePath, line: 1, end_line: 1, title: null, body: null, doc: null, kind: null, entry_points: [], fingerprint: "f" },
  }) as ReviewItem;

describe("fileFacts", () => {
  it("counts items per kind and change", () => {
    expect(
      fileFacts([item("export", "added", "a.ts"), item("export", "changed", "a.ts"), item("export", "changed", "a.ts"), item("test", "added", "a.ts")]),
    ).toEqual(["exports +1 ~2", "tests +1"]);
  });
});

describe("bundleFileEntries", () => {
  it("attaches items to their files and orders them by path, generated last", () => {
    const entries = bundleFileEntries(
      [file("a/docs/ref/x.md"), file("a/readme.md"), file("a/lib.test.ts"), file("a/lib.ts"), file("compose.yaml", { package_name: null, package_directory: null })],
      [item("export", "added", "a/lib.ts"), item("test", "added", "a/lib.test.ts")],
    );
    expect(entries.map((e) => e.file.path)).toEqual(["a/lib.test.ts", "a/lib.ts", "a/readme.md", "a/docs/ref/x.md", "compose.yaml"]);
    expect(entries[1]!.facts).toEqual(["exports +1"]);
    expect(entries[3]!.generated).toBe(true);
  });

  it("gives an item in a file the list lacks an entry of its own", () => {
    const entries = bundleFileEntries([], [item("export", "moved", "a/moved.ts")]);
    expect(entries.map((e) => e.file.path)).toEqual(["a/moved.ts"]);
  });
});

describe("marks", () => {
  it("records the head blob, or that the file is gone", () => {
    expect(reviewMarkValue(file("a.ts"))).toBe("abc");
    expect(reviewMarkValue(file("a.ts", { head_blob: null, status: "removed" }))).toBe("removed");
    expect(isGenerated("x/dist/openapi.json")).toBe(true);
  });
});

describe("packageGroups", () => {
  it("groups entries by package in order, with paths relative to the package", () => {
    const entries = bundleFileEntries([file("a/lib.ts"), file("b/x.ts", { package_name: "@x/b", package_directory: "b" }), file("compose.yaml", { package_name: null, package_directory: null })], []);
    expect(packageGroups(entries).map((g) => [g.name, g.directory, g.entries.map((e) => packageRelativePath(e.file))])).toEqual([
      ["@x/a", "a", ["lib.ts"]],
      ["@x/b", "b", ["x.ts"]],
      [null, null, ["compose.yaml"]],
    ]);
  });
});

describe("testTree", () => {
  const shape = (nodes: ReturnType<typeof testTree>): unknown[] =>
    nodes.map((n) => (n.test ? `${n.test.change} ${n.label}` : { [n.label]: shape(n.children) }));

  it("nests added and removed tests under their describe titles, removed ones in the suite they were in", () => {
    const tree = testTree([
      { name: "a > keeps", change: "unchanged", line: 2 },
      { name: "a > b > comes", change: "added", line: 4 },
      { name: "top level", change: "added", line: 9 },
      { name: "a > goes", change: "removed", line: 3 },
    ]);
    expect(shape(tree)).toEqual([{ a: [{ b: ["added comes"] }, "removed goes"] }, "added top level"]);
  });

  it("leaves out unchanged tests, and suites with nothing else", () => {
    expect(testTree([{ name: "a > keeps", change: "unchanged", line: 2 }, { name: "b > stays", change: "unchanged", line: 5 }])).toEqual([]);
  });
});

describe("routes", () => {
  const route = (operation_id: string, files: string[]): BundleRoute => ({
    operation_id,
    method: "POST",
    path: "/things",
    summary: null,
    description: null,
    spec_package: "@x/spec",
    files,
    request_schemas: [],
    response_schemas: [],
    used_by: [],
  });

  it("gathers each route's files in its order, leaving the rest in theirs", () => {
    const entries = bundleFileEntries(
      [file("h/handlers/t/create.test.ts"), file("h/handlers/t/create.ts"), file("h/lib.ts"), file("s/routes/t/create.yaml")],
      [],
    );
    const { routes, rest } = routeGroups(entries, [
      route("createThing", ["s/routes/t/create.yaml", "h/handlers/t/create.ts", "h/handlers/t/create.test.ts"]),
      route("other", ["s/routes/t/other.yaml"]),
    ]);
    expect(routes.map((r) => [r.route.operation_id, r.entries.map((e) => e.file.path)])).toEqual([
      ["createThing", ["s/routes/t/create.yaml", "h/handlers/t/create.ts", "h/handlers/t/create.test.ts"]],
    ]);
    expect(rest.map((e) => e.file.path)).toEqual(["h/lib.ts"]);
  });

  it("gives each method and path its own card, with the files they share on each", () => {
    const entries = bundleFileEntries([file("s/routes/t/n.yaml"), file("h/handlers/t/n.ts")], []);
    const { routes } = routeGroups(entries, [route("getN", ["s/routes/t/n.yaml", "h/handlers/t/n.ts"]), route("putN", ["s/routes/t/n.yaml", "h/handlers/t/n.ts"])]);
    expect(routes.map((r) => [r.route.operation_id, r.entries.length])).toEqual([
      ["getN", 2],
      ["putN", 2],
    ]);
  });

  it("names each file's role in its route", () => {
    expect(routeRole(file("s/routes/t/create.yaml"))).toBe("spec");
    expect(routeRole(file("h/handlers/t/create.ts", { package_kind: "http" }))).toBe("handler");
    expect(routeRole(file("h/handlers/t/create.test.ts"))).toBe("tests");
    expect(routeRole(file("k/requests/t/create.ts", { package_kind: "sdk" }))).toBe("request");
  });

  it("hides generated reference docs, not written ones", () => {
    expect(isHiddenReference(file("s/docs/ref/x.md", { package_kind: "spec" }))).toBe(true);
    expect(isHiddenReference(file("a/docs/ref/functions/f.md"))).toBe(true);
    expect(isHiddenReference(file("a/docs/01-overview.md"))).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { resolvePublicSurface, type SurfaceFileFacts } from "./public-surface.ts";

const facts: Record<string, SurfaceFileFacts> = {
  "pkg/index.ts": {
    exports: [{ name: "alias", signature: null }],
    reExports: [
      { specifier: "./lib/a.ts", names: null },
      { specifier: "./lib/b.ts", names: [{ exported: "alias", local: "bee" }] },
      { specifier: "@saflib/other", names: null },
    ],
  },
  "pkg/lib/a.ts": { exports: [{ name: "a", signature: "()" }], reExports: [{ specifier: "./deep.ts", names: null }] },
  "pkg/lib/deep.ts": { exports: [{ name: "deep", signature: "()" }] },
  "pkg/lib/b.ts": { exports: [{ name: "bee", signature: "()" }, { name: "hidden", signature: "()" }] },
  "pkg/queries/list.ts": { exports: [{ name: "list", signature: "()" }] },
  "pkg/queries/get.ts": { exports: [{ name: "get", signature: "()" }] },
  "pkg/internal.ts": { exports: [{ name: "secret", signature: "()" }] },
};
const files = new Set(Object.keys(facts));

describe("resolvePublicSurface", () => {
  it("follows export *, named aliases and wildcard entries; leaves the rest internal", () => {
    const s = resolvePublicSurface(
      "pkg",
      { exports: { ".": "./index.ts", "./queries/*": "./queries/*.ts" } },
      files,
      (f) => facts[f],
    );
    const pub = Object.fromEntries([...s.symbols].map(([k, v]) => [k.replace("\0", "#"), v]));
    expect(pub).toEqual({
      "pkg/lib/a.ts#a": { public_names: ["a"], entry_points: ["."] },
      "pkg/lib/deep.ts#deep": { public_names: ["deep"], entry_points: ["."] },
      "pkg/lib/b.ts#bee": { public_names: ["alias"], entry_points: ["."] },
      "pkg/queries/list.ts#list": { public_names: ["list"], entry_points: ["./queries/*"] },
      "pkg/queries/get.ts#get": { public_names: ["get"], entry_points: ["./queries/*"] },
    });
    expect(s.external).toEqual([{ entry: ".", specifier: "@saflib/other" }]);
  });

  it("falls back to index.ts without an exports map", () => {
    const s = resolvePublicSurface("pkg", {}, files, (f) => facts[f]);
    expect(s.entries).toEqual([{ key: ".", file_path: "pkg/index.ts" }]);
  });

  it("leaves out subpaths a null target excludes, as Node does", () => {
    const s = resolvePublicSurface(
      "pkg",
      { exports: { "./*": "./*.ts", "./queries/*": "./queries/*.ts", "./queries/get": null, "./internal": null } },
      files,
      (f) => facts[f],
    );
    const paths = s.entries.map((e) => e.file_path);
    expect(paths).toContain("pkg/queries/list.ts");
    expect(paths).not.toContain("pkg/queries/get.ts");
    expect(paths).not.toContain("pkg/internal.ts");
  });
});

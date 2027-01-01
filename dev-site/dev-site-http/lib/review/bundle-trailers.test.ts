import { describe, expect, it } from "vitest";
import { parseBundleTrailers } from "./bundle-trailers.ts";

describe("parseBundleTrailers", () => {
  it("maps each commit to its first Bundle trailer, accepting {#slug} too", () => {
    const out = ["aaa\u001freview-page", "bbb\u001f", "ccc\u001f{#ops}\u001eother", ""].join("\n");
    expect([...parseBundleTrailers(out)]).toEqual([
      ["aaa", "review-page"],
      ["ccc", "ops"],
    ]);
  });
});

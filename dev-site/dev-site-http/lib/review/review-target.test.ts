import { describe, expect, it } from "vitest";
import { reviewTarget } from "./review-target.ts";

describe("reviewTarget", () => {
  it("reviews the dev site's own checkout whole, not just its product", () => {
    expect(reviewTarget({ repo_root: "/repo", product_root: "recipes" }, undefined)).toEqual({
      repo_root: "/repo",
      product_root: "",
      repo: null,
    });
  });
});

import { describe, expect, it } from "vitest";
import { matchesGlob } from "./generate-typedoc.ts";

describe("matchesGlob", () => {
  it("matches files a one-star export target reaches", () => {
    expect(matchesGlob("./lib/strings.ts", "./lib/*.ts")).toBe(true);
    expect(matchesGlob("./lib/nested/x.ts", "./lib/*.ts")).toBe(true);
    expect(matchesGlob("./other/x.ts", "./lib/*.ts")).toBe(false);
    expect(matchesGlob("./lib/x.vue", "./lib/*.ts")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { parseNumstatZ } from "./diff-numstat.ts";

describe("parseNumstatZ", () => {
  it("reads plain entries, renames and binary files", () => {
    const out = parseNumstatZ("3\t1\ta.ts\0" + "0\t0\t\0old/b.ts\0new/b.ts\0" + "-\t-\timg.png\0");
    expect(out).toEqual([
      { path: "a.ts", added: 3, removed: 1 },
      { path: "new/b.ts", oldPath: "old/b.ts", added: 0, removed: 0 },
      { path: "img.png", added: null, removed: null },
    ]);
  });
});

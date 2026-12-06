import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "./parse-unified-diff.ts";

const SAMPLE = `diff --git a/src/foo.ts b/src/foo.ts
index 1111111..2222222 100644
--- a/src/foo.ts
+++ b/src/foo.ts
@@ -1,3 +1,4 @@
 export const foo = 1;
+export const bar = 2;
 unchanged
`;

describe("parseUnifiedDiff", () => {
  it("parses a single-file unified diff", () => {
    const files = parseUnifiedDiff(SAMPLE);
    expect(files).toHaveLength(1);
    expect(files[0]!.path).toBe("src/foo.ts");
    expect(files[0]!.lines.map((l) => l.kind)).toEqual([
      "meta",
      "meta",
      "meta",
      "hunk",
      "ctx",
      "add",
      "ctx",
    ]);
    expect(files[0]!.lines.find((l) => l.kind === "add")?.text).toBe(
      "export const bar = 2;",
    );
  });
});

describe("parseUnifiedDiff line numbers", () => {
  it("numbers old and new lines from each hunk header", () => {
    const [file] = parseUnifiedDiff(
      ["diff --git a/x.ts b/x.ts", "--- a/x.ts", "+++ b/x.ts", "@@ -10,3 +10,3 @@ f", " keep", "-old", "+new", " end", "@@ -40 +40,2 @@", " a", "+b"].join("\n"),
    );
    expect(file!.lines.filter((l) => l.kind !== "meta").map((l) => [l.kind, l.oldLine ?? null, l.newLine ?? null])).toEqual([
      ["hunk", null, null],
      ["ctx", 10, 10],
      ["del", 11, null],
      ["add", null, 11],
      ["ctx", 12, 12],
      ["hunk", null, null],
      ["ctx", 40, 40],
      ["add", null, 41],
    ]);
  });
});


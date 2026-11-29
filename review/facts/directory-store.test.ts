import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createDirectoryFactStore } from "./directory-store.ts";
import { parseBlobFact } from "./blob-facts.ts";

let dir = "";
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

describe("createDirectoryFactStore", () => {
  it("keeps facts between store instances, and skips what it doesn't have", async () => {
    dir = mkdtempSync(join(tmpdir(), "saf-review-facts-"));
    const fact = parseBlobFact("abc123", "export const a = 1;\n");
    await createDirectoryFactStore(dir).upsertMany([fact]);
    const [read] = await createDirectoryFactStore(dir).getByHashes(["abc123", "missing"]);
    expect(read).toEqual(fact);
  });
});

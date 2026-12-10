// @vitest-environment node
// Node's File keeps its name and bytes (jsdom's doesn't; see readMultipartParts).
import { describe, expect, it } from "vitest";
import { readMultipartParts } from "./multipart.ts";

describe("readMultipartParts", () => {
  it("reads fields and files from a FormData body", async () => {
    const form = new FormData();
    form.append("note", "hello");
    form.append("files", new File(["png-bytes"], "shot.png", { type: "image/png" }));
    const parts = await readMultipartParts(new Request("http://x.test/upload", { method: "POST", body: form }));
    expect(parts).toEqual([
      { name: "note", filename: undefined, contentType: undefined, body: "hello" },
      { name: "files", filename: "shot.png", contentType: "image/png", body: "png-bytes" },
    ]);
  });

  it("refuses a body that isn't multipart", async () => {
    await expect(readMultipartParts(new Request("http://x.test", { method: "POST", body: "{}" }))).rejects.toThrow(/not a multipart/);
  });
});

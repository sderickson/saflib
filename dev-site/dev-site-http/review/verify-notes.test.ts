import { describe, expect, it } from "vitest";
import { parseVerifyNote } from "./verify-notes.ts";

describe("parseVerifyNote", () => {
  it("reads a saf-verify note and rejects anything else", () => {
    const at = new Date().toISOString();
    expect(parseVerifyNote(JSON.stringify({ result: "fail", tier: "fast", at, failed: ["typecheck"] }))).toEqual({ result: "fail", tier: "fast", at, failed: ["typecheck"] });
    expect(parseVerifyNote("not json")).toBeNull();
    expect(parseVerifyNote(JSON.stringify({ result: "maybe", tier: "fast", at }))).toBeNull();
  });
});

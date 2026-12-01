import { describe, expect, it } from "vitest";
import { formatContract, lineDiff, narrativeForPullRequest } from "./review-format.ts";

describe("formatContract", () => {
  it("puts interface members on their own lines, leaving nested objects intact", () => {
    expect(formatContract("{ a: string; b: { c: number; d: string }; e?: () => void }")).toBe(
      "{\n  a: string;\n  b: { c: number; d: string };\n  e?: () => void;\n}",
    );
  });

  it("splits long parameter lists and keeps short ones on one line", () => {
    expect(formatContract("(a: number): void")).toBe("(a: number): void");
    expect(formatContract("(dbKey: DbKey, params: { since?: Date; includeDeleted?: boolean; limit?: number }): Promise<ReturnsError<X[], never>>")).toBe(
      "(\n  dbKey: DbKey,\n  params: { since?: Date; includeDeleted?: boolean; limit?: number },\n): Promise<ReturnsError<X[], never>>",
    );
  });

  it("puts array and object literal elements on their own lines", () => {
    expect(formatContract('= [ "ops:read", "ops:triage", "ops:alerts-ingest", "ops:query", ] as const')).toBe(
      '= [\n  "ops:read",\n  "ops:triage",\n  "ops:alerts-ingest",\n  "ops:query",\n] as const',
    );
  });

  it("leaves multi-line text alone", () => {
    expect(formatContract("constructor()\nget(): number")).toBe("constructor()\nget(): number");
  });
});

describe("lineDiff", () => {
  it("marks removed, added and unchanged lines", () => {
    expect(lineDiff("a\nb\nc", "a\nB\nc\nd")).toEqual([
      { kind: "ctx", text: "a" },
      { kind: "del", text: "b" },
      { kind: "add", text: "B" },
      { kind: "ctx", text: "c" },
      { kind: "add", text: "d" },
    ]);
  });
});

describe("narrativeForPullRequest", () => {
  it("drops the title line and heading anchors, keeping commits for GitHub to link", () => {
    const md = "# Make it fast\n\nWhy it was slow.\n\n## Feature: Recorded totals {#digest-speed}\n\nCommits: 67e8d78c 27e01d02\n\nWhat changed.\n";
    expect(narrativeForPullRequest(md)).toBe(
      "Why it was slow.\n\n## Feature: Recorded totals\n\nCommits: 67e8d78c 27e01d02\n\nWhat changed.\n",
    );
  });
});

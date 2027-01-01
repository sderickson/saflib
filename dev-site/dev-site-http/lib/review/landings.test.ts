import { describe, expect, it } from "vitest";
import { bundlesOf, describeMerge } from "./landings.ts";

const hash = "0123456789abcdef0123456789abcdef01234567";

describe("bundlesOf", () => {
  it("reads one bundle, without what the squash and the trailers add", () => {
    const body = "What it does.\n\nDecisions:\n\n- Keep it? Yes\n\nSquashed from 2 commits: aaaaaaaa bbbbbbbb.\n\nCo-Authored-By: A <a@example.com>";
    expect(bundlesOf({ hash, subject: "Thing", body })).toEqual([
      { slug: "01234567", kind: null, title: "Thing", summary: "What it does.\n\nDecisions:\n\n- Keep it? Yes", commits: [hash] },
    ]);
  });

  it("reads each of several squashed into one commit", () => {
    const body = "## Feature: One\n\nFirst.\n\n## Fix: Two\n\nSecond.\n\nSquashed together because a conflicts with b.\n\nSquashed from 2 commits: aaaaaaaa bbbbbbbb.";
    expect(bundlesOf({ hash, subject: "One; Two", body })).toEqual([
      { slug: "01234567-1", kind: "feature", title: "One", summary: "First.", commits: [hash] },
      { slug: "01234567-2", kind: "fix", title: "Two", summary: "Second.", commits: [hash] },
    ]);
  });

  it("leaves a message's own last paragraph, unless it's trailers", () => {
    const summary = (body: string) => bundlesOf({ hash, subject: "Thing", body })[0]!.summary;
    expect(summary("First.\n\nNote: this stays. It's a sentence\nover two lines.")).toContain("over two lines.");
    expect(summary("Co-Authored-By: A <a@example.com>")).toBe("");
    expect(summary("")).toBe("");
  });
});

describe("describeMerge", () => {
  it("reads GitHub's two ways to word a merge, and a merge by hand", () => {
    expect(describeMerge({ subject: "Fixes (#12)", body: "Why.\n\nOne commit per feature or fix; the review (each one's\nsummary) is below, kept up to date by `saf-dev-site review publish`." })).toEqual({ title: "Fixes", overview: "Why.", pull_request: 12 });
    expect(describeMerge({ subject: "Merge pull request #3 from me/topic", body: "Fixes\n\nWhy." })).toEqual({ title: "Fixes", overview: "Why.", pull_request: 3 });
    expect(describeMerge({ subject: "Merge branch 'topic'", body: "" })).toEqual({ title: "Merge branch 'topic'", overview: "", pull_request: null });
  });
});

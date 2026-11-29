import { describe, expect, it } from "vitest";
import { parseNarrative, renderNarrative, resolveBundleCommits } from "./narrative-format.ts";

const md = `# Make products easy to maintain

Why this branch exists.

- a list in the overview

## Feature: Product analytics {#analytics}

Commits: aaaa1111 bbbb2222,
  cccc3333

Events land in the logs DB.

Second paragraph.

## Fix: Request ids

Commits: dddd4444

Internal callers got one shared id.
`;

describe("narrative format", () => {
  it("parses the title, overview and bundles (slug from the heading or the title)", () => {
    const { document, problems } = parseNarrative(md);
    expect(problems).toEqual([]);
    expect(document.title).toBe("Make products easy to maintain");
    expect(document.overview).toBe("Why this branch exists.\n\n- a list in the overview");
    expect(document.bundles).toEqual([
      { slug: "analytics", kind: "feature", title: "Product analytics", summary: "Events land in the logs DB.\n\nSecond paragraph.", commits: ["aaaa1111", "bbbb2222", "cccc3333"] },
      { slug: "request-ids", kind: "fix", title: "Request ids", summary: "Internal callers got one shared id.", commits: ["dddd4444"] },
    ]);
  });

  it("round-trips through render", () => {
    const { document } = parseNarrative(md);
    expect(parseNarrative(renderNarrative(document)).document).toEqual(document);
  });

  it("reports bad headings and non-hash commits", () => {
    expect(parseNarrative("# T\n\n## Something\n\n## Feature: X\n\nCommits: nothash\n").problems).toEqual([
      'Line 3: bundle headings look like "## Feature: Title {#slug}" (Feature, Fix, Refactor or Chore)',
      '"nothash" in x isn\'t a commit hash',
    ]);
  });

  it("resolves prefixes to branch commits and lists unassigned ones", () => {
    const { document } = parseNarrative(md);
    const branch = ["aaaa1111ffff", "bbbb2222ffff", "cccc3333ffff", "eeee5555ffff"];
    const r = resolveBundleCommits(document, branch);
    expect(r.document.bundles[0]!.commits).toEqual(["aaaa1111ffff", "bbbb2222ffff", "cccc3333ffff"]);
    expect(r.problems).toEqual(["dddd4444 (in request-ids) isn't a commit on this branch"]);
    expect(r.unassigned).toEqual(["eeee5555ffff"]);
  });
});

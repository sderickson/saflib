import { describe, expect, it } from "vitest";
import { claimByTrailers, parseNarrative, renderNarrative, resolveBundleCommits, TRAILER_STUB_SUMMARY } from "./narrative-format.ts";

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
      { slug: "analytics", kind: "feature", title: "Product analytics", summary: "Events land in the logs DB.\n\nSecond paragraph.", commits: ["aaaa1111", "bbbb2222", "cccc3333"], questions: [] },
      { slug: "request-ids", kind: "fix", title: "Request ids", summary: "Internal callers got one shared id.", commits: ["dddd4444"], questions: [] },
    ]);
  });

  it("takes a Commits: paragraph after the summary too", () => {
    const { document } = parseNarrative("# T\n\n## Fix: A thing\n\nWhy it was wrong.\n\nCommits: 0b388a72 058a90d6\n");
    expect(document.bundles[0]!.commits).toEqual(["0b388a72", "058a90d6"]);
    expect(document.bundles[0]!.summary).toBe("Why it was wrong.");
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

  describe("questions", () => {
    const withQuestions = `# T

## Feature: Audit routes {#audit}

Commits: aaaa1111

The seal route is always mounted.

### Question: Should the seal route always be mounted? {#seal-mount}

It used to exist only when sealing was set up.

- [x] Always mount it; 404 when sealing isn't set up {#always}
- [ ] Mount it only when sealing is set up

### Question: Anything to rename?

Current: Nothing yet.
`;

    it("parses multiple-choice and free-form questions after the summary", () => {
      const { document, problems } = parseNarrative(withQuestions);
      expect(problems).toEqual([]);
      const b = document.bundles[0]!;
      expect(b.summary).toBe("The seal route is always mounted.");
      expect(b.questions).toEqual([
        {
          id: "seal-mount",
          prompt: "Should the seal route always be mounted?",
          context: "It used to exist only when sealing was set up.",
          options: [
            { id: "always", label: "Always mount it; 404 when sealing isn't set up", current: true },
            { id: "mount-it-only-when-sealing-is-set-up", label: "Mount it only when sealing is set up", current: false },
          ],
          current_text: null,
        },
        { id: "anything-to-rename", prompt: "Anything to rename?", context: "", options: [], current_text: "Nothing yet." },
      ]);
    });

    it("round-trips questions through render", () => {
      const { document } = parseNarrative(withQuestions);
      expect(parseNarrative(renderNarrative(document)).document).toEqual(document);
    });

    it("needs exactly one current option, and unique ids", () => {
      const bad = "# T\n\n## Feature: X\n\n### Question: Q {#q}\n\n- [ ] a\n- [ ] b\n\n### Question: Q {#q}\n\n- [x] a {#a}\n- [x] b {#a}\n";
      expect(parseNarrative(bad).problems).toEqual([
        'question "q" in x: check exactly one option ("- [x]"), the state the branch is in now',
        'question "q" in x: check exactly one option ("- [x]"), the state the branch is in now',
        'question "q" in x: two options share the id "a"',
        'Two questions in x share the id "q"',
      ]);
    });
  });
});

describe("claimByTrailers", () => {
  const doc = {
    title: "T",
    overview: "",
    bundles: [
      { slug: "a", kind: "feature" as const, title: "A", summary: "", commits: ["c2"] },
      { slug: "b", kind: "fix" as const, title: "B", summary: "", commits: [] },
    ],
  };

  it("adds trailer-claimed commits in branch order; a listed commit stays where it's listed", () => {
    const trailers = new Map([["c1", "a"], ["c2", "b"], ["c3", "b"]]);
    const { document, stubs } = claimByTrailers(doc, ["c1", "c2", "c3"], trailers);
    expect(document.bundles.map((b) => [b.slug, b.commits])).toEqual([["a", ["c1", "c2"]], ["b", ["c3"]]]);
    expect(stubs).toEqual([]);
  });

  it("makes a stub bundle for a slug the narrative doesn't have", () => {
    const { document, stubs } = claimByTrailers(doc, ["c1", "c4"], new Map([["c4", "new-thing"]]));
    expect(stubs).toEqual(["new-thing"]);
    expect(document.bundles.at(-1)).toEqual({ slug: "new-thing", kind: "chore", title: "new-thing", summary: TRAILER_STUB_SUMMARY, commits: ["c4"] });
  });
});

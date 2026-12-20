import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { rewriteNarrativeCommits, squashByBundles, wrapMarkdown, type SquashBundle } from "./review-squash.ts";

function repo() {
  const dir = mkdtempSync(path.join(tmpdir(), "squash-test-"));
  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" },
    }).trim();
  git("init", "--quiet", "-b", "main");
  const commit = (file: string, content: string, message = `change ${file}`) => {
    writeFileSync(path.join(dir, file), content);
    git("add", file);
    git("commit", "--quiet", "--no-verify", "-m", message);
    return git("rev-parse", "HEAD");
  };
  commit("a.txt", "a\n");
  commit("b.txt", "b\n");
  git("checkout", "--quiet", "-b", "feature");
  return { dir, git, commit };
}

const bundle = (slug: string, commits: string[], summary = `What ${slug} does.`): SquashBundle => ({
  slug,
  kind: "feature",
  title: `Title of ${slug}`,
  summary,
  commits,
});

describe("squashByBundles", () => {
  it("goes by origin's base when the local one is behind", () => {
    const { dir, git, commit } = repo();
    git("update-ref", "refs/remotes/origin/main", commit("b.txt", "merged upstream\n"));
    const a1 = commit("a.txt", "a1\n");
    git("checkout", "--quiet", "main");
    const result = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles: [bundle("a", [a1])] });
    expect(result.groups.map((g) => g.commits)).toEqual([[a1]]);
  });

  it("makes one commit per bundle, in first-commit order, with the branch's tree", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    const b1 = commit("b.txt", "b1\n");
    const a2 = commit("a.txt", "a2\n", "more a\n\nSupport-Ticket: T123\nBundle: a\nCo-Authored-By: Someone <s@example.com>");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({
      repo: dir,
      base: "main",
      head: "feature",
      branch: "squashed",
      bundles: [bundle("b", [b1]), bundle("a", [a1, a2], "What a does. It has parts:\n\n- one\n- two")],
    });

    expect(result.groups.map((g) => g.slugs)).toEqual([["a"], ["b"]]);
    expect(git("rev-list", "--count", "main..squashed")).toBe("2");
    expect(git("rev-parse", "squashed^{tree}")).toBe(git("rev-parse", "feature^{tree}"));
    const message = git("log", "-1", "--format=%B", result.groups[0]!.commit!);
    expect(message).toContain("Title of a\n\nWhat a does. It has parts:\n\n- one\n- two");
    expect(message).toContain("Co-Authored-By: Someone <s@example.com>");
    // A deploy marks tickets from Support-Ticket; Bundle only steered the squash.
    expect(message).toContain("Support-Ticket: T123");
    expect(message).not.toContain("Bundle: a");
    expect(result.mapping[a2]).toBe(result.groups[0]!.commit);
  });

  it("skips merges that bring main in, and refuses other merges", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    git("checkout", "--quiet", "main");
    commit("c.txt", "c\n", "main moves on");
    git("checkout", "--quiet", "feature");
    git("merge", "--quiet", "--no-edit", "main");
    const b1 = commit("b.txt", "b1\n");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles: [bundle("a", [a1]), bundle("b", [b1])] });
    expect(result.groups.map((g) => g.slugs)).toEqual([["a"], ["b"]]);
    expect(git("rev-list", "--count", "main..squashed")).toBe("2");
    expect(git("rev-parse", "squashed^{tree}")).toBe(git("rev-parse", "feature^{tree}"));
    // A superproject pointing at the merge gets the squashed commit with everything before it.
    expect(result.submoduleMap.includes[git("rev-parse", "feature^")]).toBe(result.groups[0]!.commit);

    git("checkout", "--quiet", "-b", "other", "main~1");
    commit("d.txt", "d\n", "another branch's work");
    git("checkout", "--quiet", "feature");
    git("merge", "--quiet", "--no-edit", "other");
    git("checkout", "--quiet", "main");
    expect(() =>
      squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed-2", bundles: [bundle("a", [a1]), bundle("b", [b1])] }),
    ).toThrow(/merges in work that isn't on main/);
  });

  it("commits the branch's tree for a last bundle whose commits the main merge reconciled", () => {
    const { dir, git, commit } = repo();
    // a changes b.txt; main changes it too; the merge reconciles them.
    const a1 = commit("b.txt", "b feature\n");
    git("checkout", "--quiet", "main");
    commit("b.txt", "b main\n", "main changes b");
    git("checkout", "--quiet", "feature");
    try {
      git("merge", "--quiet", "--no-edit", "main");
    } catch {
      writeFileSync(path.join(dir, "b.txt"), "b main and feature\n");
      git("add", "b.txt");
      git("commit", "--quiet", "--no-verify", "--no-edit");
    }
    const c1 = commit("c.txt", "c\n");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles: [bundle("a", [a1]), bundle("c", [c1])] });
    expect(result.groups.map((g) => g.slugs)).toEqual([["c"], ["a"]]);
    expect(git("rev-list", "--count", "main..squashed")).toBe("2");
    expect(git("rev-parse", "squashed^{tree}")).toBe(git("rev-parse", "feature^{tree}"));
    expect(git("show", "squashed:b.txt")).toBe("b main and feature");
  });

  it("reorders bundles that apply cleanly in either order but only add up in the branch's", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    // b adds a line that a's later commit removes: replayed a-first, the
    // removal finds nothing to remove and b's line survives, with no conflict.
    const b1 = commit("b.txt", "b\nadded by b\n");
    const a2 = commit("b.txt", "b\n");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles: [bundle("a", [a1, a2]), bundle("b", [b1])] });

    expect(result.groups.map((g) => g.slugs)).toEqual([["b"], ["a"]]);
    expect(git("rev-parse", "squashed^{tree}")).toBe(git("rev-parse", "feature^{tree}"));
  });

  it("tries the other order when a bundle needs a later bundle's earlier commit", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    const b1 = commit("b.txt", "b1\n");
    // a's second commit edits what b changed.
    const a2 = commit("b.txt", "b1 then a\n");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles: [bundle("a", [a1, a2]), bundle("b", [b1])] });

    expect(result.groups.map((g) => g.slugs)).toEqual([["b"], ["a"]]);
    expect(git("rev-parse", "squashed^{tree}")).toBe(git("rev-parse", "feature^{tree}"));
  });

  it("merges two bundles when neither order applies", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    const b1 = commit("a.txt", "a1 b1\n");
    const a2 = commit("a.txt", "a1 b1 a2\n");
    const c1 = commit("c.txt", "c\n");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({
      repo: dir,
      base: "main",
      head: "feature",
      branch: "squashed",
      bundles: [bundle("a", [a1, a2]), bundle("b", [b1]), bundle("c", [c1])],
    });

    expect(result.groups.map((g) => g.slugs)).toEqual([["a", "b"], ["c"]]);
    expect(result.groups[0]!.mergedBecause[0]).toContain("a.txt");
    const message = git("log", "-1", "--format=%B", result.groups[0]!.commit!);
    expect(message.split("\n")[0]).toBe("Title of a; Title of b");
    expect(message).toContain("Squashed together because");
    expect(git("rev-parse", "squashed^{tree}")).toBe(git("rev-parse", "feature^{tree}"));
  });

  it("puts each bundle's decisions in its message, and squashes the same branch to the same hashes", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    git("checkout", "--quiet", "main");
    const bundles: SquashBundle[] = [
      {
        ...bundle("a", [a1]),
        questions: [
          { prompt: "Which way?", options: [{ label: "This way", current: true }, { label: "That way", current: false }], current_text: null },
          { prompt: "Free-form?", options: [], current_text: "Settled like so" },
        ],
      },
    ];

    const first = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles });
    const message = git("log", "-1", "--format=%B", first.tip);
    expect(message).toContain("Decisions:\n\n- Which way? This way\n- Free-form? Settled like so");
    const second = squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles });
    expect(second.tip).toBe(first.tip);
  });

  it("refuses commits no bundle claims, and leaves the branch alone", () => {
    const { dir, git, commit } = repo();
    const a1 = commit("a.txt", "a1\n");
    commit("b.txt", "b1\n");
    expect(() => squashByBundles({ repo: dir, base: "main", head: "feature", branch: "squashed", bundles: [bundle("a", [a1])] })).toThrow(/no bundle/);
    expect(git("branch", "--list", "squashed")).toBe("");
  });

  it("maps submodule pointers through the submodule's squash", () => {
    const { dir, git, commit } = repo();
    const old1 = "1".repeat(40);
    const old2 = "2".repeat(40);
    const new1 = "a".repeat(40);
    const pointTo = (hash: string, message: string) => {
      git("update-index", "--add", "--cacheinfo", `160000,${hash},lib`);
      git("commit", "--quiet", "--no-verify", "-m", message);
      return git("rev-parse", "HEAD");
    };
    const bump1 = pointTo(old1, "bump 1");
    const a1 = commit("a.txt", "a1\n");
    const bump2 = pointTo(old2, "bump 2");
    git("checkout", "--quiet", "main");

    const result = squashByBundles({
      repo: dir,
      base: "main",
      head: "feature",
      branch: "squashed",
      bundles: [bundle("bumps", [bump1, bump2]), bundle("a", [a1])],
      // Both old commits ended up in one squashed submodule commit.
      submodules: { lib: { includes: { [old1]: new1, [old2]: new1 }, order: [new1] } },
    });

    expect(git("ls-tree", "squashed", "lib")).toContain(new1);
    expect(git("diff", "--name-only", "squashed", "feature")).toBe("lib");
    expect(result.groups).toHaveLength(2);
  });
});

describe("rewriteNarrativeCommits", () => {
  it("points each bundle's Commits paragraph at its squashed commit", () => {
    const md = [
      "# Title",
      "",
      "## Feature: One {#one}",
      "",
      "Commits: 1111111 2222222",
      "  3333333",
      "",
      "Body one.",
      "",
      "## Fix: Two",
      "",
      "Commits: 4444444",
      "",
      "Commits: in the body stays.",
    ].join("\n");
    const out = rewriteNarrativeCommits(md, [
      { slugs: ["one", "two"], commits: [], commit: "abcdef0123456789", mergedBecause: [] },
    ]);
    expect(out).toContain("## Feature: One {#one}\n\nCommits: abcdef01\n\nBody one.");
    expect(out).toContain("## Fix: Two\n\nCommits: abcdef01\n\nCommits: in the body stays.");
  });
});

describe("wrapMarkdown", () => {
  it("fills paragraphs and list items to 72 columns and leaves code alone", () => {
    const long = Array.from({ length: 20 }, (_, i) => `word${i}`).join(" ");
    const out = wrapMarkdown(`${long}\n\n- ${long}\n\n\`\`\`\n${long}\n\`\`\``);
    const lines = out.split("\n");
    expect(Math.max(...lines.filter((l) => !l.includes("word19 ") && l !== long).map((l) => l.length))).toBeLessThanOrEqual(72);
    expect(lines).toContain(long);
    expect(out).toMatch(/\n- word0 [^\n]+\n  word/);
  });
});

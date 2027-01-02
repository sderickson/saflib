import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { publishReview, REVIEW_COMMENT_MARKER, reviewCommentBody, type GhRunner, type ReviewSite } from "./review-publish.ts";

const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };

function setup() {
  const root = mkdtempSync(path.join(tmpdir(), "publish-test-"));
  const remote = path.join(root, "remote.git");
  const dir = path.join(root, "work");
  const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
  execFileSync("git", ["init", "--quiet", "--bare", remote]);
  execFileSync("git", ["init", "--quiet", "-b", "main", dir]);
  const commit = (file: string, content: string) => {
    writeFileSync(path.join(dir, file), content);
    git("add", file);
    git("commit", "--quiet", "--no-verify", "-m", `change ${file}`);
    return git("rev-parse", "HEAD");
  };
  commit("a.txt", "a\n");
  git("remote", "add", "origin", remote);
  git("push", "--quiet", "origin", "main");
  git("checkout", "--quiet", "-b", "topic");
  const a1 = commit("a.txt", "a1\n");
  const b1 = commit("b.txt", "b1\n");
  return { dir, remote, git, commit, a1, b1 };
}

/** A dev site holding one narrative, recording what's put and exported. */
function fakeSite(bundles: () => { slug: string; commits: string[] }[]) {
  const puts: string[] = [];
  const site: ReviewSite = {
    getNarrative: async () => ({
      branch: "topic",
      base: "main",
      title: "Topic work",
      overview: "Why this branch.",
      markdown: "# Topic work\n",
      bundles: bundles().map((b) => ({ ...b, kind: "feature", title: `Title ${b.slug}`, summary: `About ${b.slug}.` })),
    }),
    putNarrative: async (_md, head) => {
      puts.push(head);
    },
    getExport: async (head) => `# Review of ${head}\n`,
    saveLanded: async () => {},
  };
  return { site, puts };
}

/** A stand-in for GitHub: one repo's PRs and comments. */
function fakeGh() {
  const prs: { number: number; url: string; head: string; body: string }[] = [];
  const comments: { id: number; body: string }[] = [];
  const calls: string[][] = [];
  const valueAfter = (args: string[], flag: string) => args[args.indexOf(flag) + 1]!;
  const gh: GhRunner = (args) => {
    calls.push(args);
    if (args[0] === "pr" && args[1] === "list") return JSON.stringify(prs.filter((p) => p.head === valueAfter(args, "--head")));
    if (args[0] === "pr" && args[1] === "create") {
      const number = prs.length + 1;
      const url = `https://github.com/acme/widget/pull/${number}`;
      prs.push({ number, url, head: valueAfter(args, "--head"), body: readFileSync(valueAfter(args, "--body-file"), "utf8") });
      return url;
    }
    if (args[0] === "pr" && args[1] === "comment") {
      comments.push({ id: comments.length + 100, body: readFileSync(valueAfter(args, "--body-file"), "utf8") });
      return "";
    }
    if (args[0] === "api" && args.includes("--paginate")) {
      return comments
        .filter((c) => c.body.startsWith(REVIEW_COMMENT_MARKER))
        .map((c) => JSON.stringify(c))
        .join("\n");
    }
    if (args[0] === "api" && args.includes("PATCH")) {
      const id = Number(/comments\/(\d+)/.exec(args.find((a) => a.includes("comments/"))!)![1]);
      comments.find((c) => c.id === id)!.body = readFileSync(valueAfter(args, "-F").replace("body=@", ""), "utf8");
      return "";
    }
    throw new Error(`unexpected gh ${args.join(" ")}`);
  };
  return { gh, prs, comments, calls };
}

// Each test drives real git (squash, push to a bare remote): one runs ~175
// git processes, about 4.5s alone, which passes 5s under full-suite load.
describe("publishReview", { timeout: 30_000 }, () => {
  it("pushes the squashed branch, opens a PR with the review in a comment, and on a rerun changes only what changed", async () => {
    const { dir, git, commit, a1, b1 } = setup();
    let bundles = [
      { slug: "a", commits: [a1] },
      { slug: "b", commits: [b1] },
    ];
    const { site, puts } = fakeSite(() => bundles);
    const github = fakeGh();

    const [first] = await publishReview({ repo: dir, site, gh: github.gh });
    expect(first!.pushed).toBe("created");
    expect(first!.pr).toMatchObject({ number: 1, created: true });
    expect(first!.comment).toBe("created");
    expect(git("rev-parse", "origin/topic-squashed")).toBe(first!.tip);
    expect(execFileSync("git", ["rev-parse", "refs/heads/topic-squashed"], { cwd: path.join(dir, "../remote.git"), encoding: "utf8" }).trim()).toBe(first!.tip);
    expect(puts).toEqual(["topic-squashed"]);
    expect(github.prs[0]!.body).toContain("Why this branch.");
    expect(github.comments[0]!.body).toBe(reviewCommentBody("# Review of topic-squashed\n"));

    // Nothing changed: nothing to push, the same PR, the same comment.
    const [again] = await publishReview({ repo: dir, site, gh: github.gh });
    expect(again!.tip).toBe(first!.tip);
    expect(again!.pushed).toBe("unchanged");
    expect(again!.pr).toMatchObject({ number: 1, created: false });
    expect(again!.comment).toBe("unchanged");

    // A review fix lands on the branch: force-pushed over the last push.
    const a2 = commit("a.txt", "a2\n");
    bundles = [
      { slug: "a", commits: [a1, a2] },
      { slug: "b", commits: [b1] },
    ];
    const [updated] = await publishReview({ repo: dir, site, gh: github.gh });
    expect(updated!.pushed).toBe("updated");
    expect(git("rev-parse", "origin/topic-squashed")).toBe(updated!.tip);
    expect(github.prs).toHaveLength(1);
  });

  it("leaves a merged branch alone: no push, no new PR", async () => {
    const { dir, git, a1, b1 } = setup();
    const { site } = fakeSite(() => [
      { slug: "a", commits: [a1] },
      { slug: "b", commits: [b1] },
    ]);
    const github = fakeGh();
    const [first] = await publishReview({ repo: dir, site, gh: github.gh });

    // The PR lands with a merge commit, and closes.
    git("checkout", "--quiet", "main");
    git("merge", "--quiet", "--no-ff", "--no-edit", "topic-squashed");
    const merge = git("rev-parse", "HEAD");
    git("push", "--quiet", "origin", "main");
    git("checkout", "--quiet", "topic");
    github.prs.length = 0;

    const [again] = await publishReview({ repo: dir, site, gh: github.gh });
    expect(again).toMatchObject({ tip: first!.tip, pushed: "merged", merged: merge, pr: null });
    expect(github.prs).toHaveLength(0);
  });

  it("refuses to push over someone else's push to the squashed branch", async () => {
    const { dir, remote, a1, b1 } = setup();
    const { site } = fakeSite(() => [
      { slug: "a", commits: [a1] },
      { slug: "b", commits: [b1] },
    ]);
    const github = fakeGh();
    await publishReview({ repo: dir, site, gh: github.gh });

    // Another clone pushes to the squashed branch.
    const other = mkdtempSync(path.join(tmpdir(), "publish-other-"));
    execFileSync("git", ["clone", "--quiet", "-b", "topic-squashed", remote, other], { env });
    writeFileSync(path.join(other, "c.txt"), "c\n");
    execFileSync("git", ["add", "c.txt"], { cwd: other });
    execFileSync("git", ["commit", "--quiet", "--no-verify", "-m", "theirs"], { cwd: other, env });
    execFileSync("git", ["push", "--quiet", "origin", "topic-squashed"], { cwd: other });

    // Ours changes too, so there's something to push.
    writeFileSync(path.join(dir, "a.txt"), "a2\n");
    execFileSync("git", ["commit", "--quiet", "--no-verify", "-am", "more a"], { cwd: dir, env });
    const a2 = execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
    const { site: site2 } = fakeSite(() => [
      { slug: "a", commits: [a1, a2] },
      { slug: "b", commits: [b1] },
    ]);
    await expect(publishReview({ repo: dir, site: site2, gh: github.gh })).rejects.toThrow(/refused/);
  });

  it("in a dry run pushes, opens and comments nothing", async () => {
    const { dir, git, a1, b1 } = setup();
    const { site } = fakeSite(() => [
      { slug: "a", commits: [a1] },
      { slug: "b", commits: [b1] },
    ]);
    const github = fakeGh();
    const lines: string[] = [];
    const [result] = await publishReview({ repo: dir, site, gh: github.gh, dryRun: true, log: (l) => lines.push(l) });
    expect(result!.pushed).toBe("dry-run");
    expect(github.prs).toHaveLength(0);
    expect(github.calls.every((c) => c[1] === "list")).toBe(true);
    expect(() => git("rev-parse", "--verify", "origin/topic-squashed")).toThrow();
    expect(lines.join("\n")).toContain("Would open a PR");
  });
});

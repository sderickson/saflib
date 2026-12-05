import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { landReview } from "./review-land.ts";
import { REVIEW_COMMENT_MARKER, type GhRunner, type ReviewSite } from "./review-publish.ts";

const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };

function setup() {
  const root = mkdtempSync(path.join(tmpdir(), "land-test-"));
  const remote = path.join(root, "remote.git");
  const dir = path.join(root, "work");
  const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
  execFileSync("git", ["init", "--quiet", "--bare", "-b", "main", remote]);
  execFileSync("git", ["init", "--quiet", "-b", "main", dir]);
  const commit = (file: string, content: string) => {
    writeFileSync(path.join(dir, file), content);
    git("add", file);
    git("commit", "--quiet", "--no-verify", "-m", `change ${file}`);
    return git("rev-parse", "HEAD");
  };
  commit("a.txt", "a\n");
  git("remote", "add", "origin", remote);
  git("push", "--quiet", "-u", "origin", "main");
  git("remote", "set-head", "origin", "main");
  git("checkout", "--quiet", "-b", "topic");
  const a1 = commit("a.txt", "a1\n");
  const site: ReviewSite = {
    getNarrative: async () => ({
      branch: "topic",
      base: "main",
      title: "Topic",
      overview: "Why.",
      markdown: "# Topic\n",
      bundles: [{ slug: "a", kind: "feature", title: "A", summary: "About a.", commits: [a1] }],
    }),
    putNarrative: async () => {},
    getExport: async (head) => `# Review of ${head}\n`,
  };
  return { dir, git, site };
}

/** GitHub stand-in: PRs, comments, CI results to hand out in turn, and merges. */
function fakeGh(ci: Array<Array<Record<string, string>>>) {
  const prs: { number: number; url: string; head: string; sha: string }[] = [];
  const merges: string[][] = [];
  const comments: { id: number; body: string }[] = [];
  const valueAfter = (args: string[], flag: string) => args[args.indexOf(flag) + 1]!;
  let dir = "";
  const gh: GhRunner = (args, cwd) => {
    dir = cwd;
    if (args[0] === "pr" && args[1] === "list") return JSON.stringify(prs.filter((p) => p.head === valueAfter(args, "--head")));
    if (args[0] === "pr" && args[1] === "create") {
      const number = prs.length + 1;
      const url = `https://github.com/acme/widget/pull/${number}`;
      prs.push({ number, url, head: valueAfter(args, "--head"), sha: "" });
      return url;
    }
    if (args[0] === "pr" && args[1] === "comment") {
      comments.push({ id: comments.length + 100, body: readFileSync(valueAfter(args, "--body-file"), "utf8") });
      return "";
    }
    if (args[0] === "api" && args.includes("--paginate")) {
      return comments.filter((c) => c.body.startsWith(REVIEW_COMMENT_MARKER)).map((c) => JSON.stringify(c)).join("\n");
    }
    if (args[0] === "pr" && args[1] === "view") {
      const pr = prs.find((p) => String(p.number) === args[2])!;
      const sha = execFileSync("git", ["rev-parse", `refs/remotes/origin/${pr.head}`], { cwd: dir, encoding: "utf8" }).trim();
      return JSON.stringify({ headRefOid: sha, statusCheckRollup: ci.length > 1 ? ci.shift() : ci[0] });
    }
    if (args[0] === "pr" && args[1] === "merge") {
      merges.push(args);
      return "";
    }
    throw new Error(`unexpected gh ${args.join(" ")}`);
  };
  return { gh, prs, merges };
}

const passed = [{ name: "unit-tests", status: "COMPLETED", conclusion: "SUCCESS" }];
const running = [{ name: "unit-tests", status: "IN_PROGRESS" }];
const failed = [{ name: "unit-tests", status: "COMPLETED", conclusion: "FAILURE" }];
const noSleep = async () => {};

describe("landReview", () => {
  it("publishes, runs the checks, waits for CI, merges pinned to the checked commit, and goes back to main", async () => {
    const { dir, git, site } = setup();
    const github = fakeGh([running, passed]);
    const ran: string[] = [];
    const result = await landReview({
      repo: dir,
      site,
      gh: github.gh,
      checks: [
        { repo: null, command: "typecheck" },
        { repo: ".", command: "unit tests" },
        { repo: "lib", command: "lib tests" },
      ],
      runCheck: (c) => (ran.push(c), true),
      sleep: noSleep,
    });
    expect(ran).toEqual(["typecheck", "unit tests"]);
    const tip = git("rev-parse", "refs/remotes/origin/topic-squashed");
    expect(github.merges).toEqual([["pr", "merge", "1", "--merge", "--match-head-commit", tip, "--delete-branch"]]);
    expect(result.merged).toEqual([{ repo: ".", url: "https://github.com/acme/widget/pull/1", commit: tip }]);
    expect(git("branch", "--show-current")).toBe("main");
  });

  it("merges nothing when a local check fails", async () => {
    const { dir, site } = setup();
    const github = fakeGh([passed]);
    await expect(
      landReview({ repo: dir, site, gh: github.gh, checks: [{ repo: null, command: "typecheck" }], runCheck: () => false, sleep: noSleep }),
    ).rejects.toThrow(/Local check failed: typecheck/);
    expect(github.merges).toEqual([]);
  });

  it("merges nothing when CI fails", async () => {
    const { dir, site } = setup();
    const github = fakeGh([running, failed]);
    await expect(landReview({ repo: dir, site, gh: github.gh, sleep: noSleep })).rejects.toThrow(/CI failed on .*unit-tests/);
    expect(github.merges).toEqual([]);
  });
});

import { describe, expect, it, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { LandStep } from "@saflib/dev-site-runner/lib/land-messages";
import { landBranch } from "./land-branch.ts";
import { landReview, MergedElsewhereError, onlyRepointedToSameFiles } from "./review-land.ts";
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
  git("config", "user.name", "t");
  git("config", "user.email", "t@example.com");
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
    saveLanded: async () => {},
  };
  return { dir, git, site, commit };
}

/** GitHub stand-in: PRs, comments, and CI results to hand out in turn. `merges` is what main has had merged, newest first. */
function fakeGh(ci: Array<Array<Record<string, string>>>) {
  const prs: { number: number; url: string; head: string; sha: string }[] = [];
  const comments: { id: number; body: string }[] = [];
  const valueAfter = (args: string[], flag: string) => args[args.indexOf(flag) + 1]!;
  let dir = "";
  let origin = "";
  let jobs: Array<Record<string, string>> = [];
  const gh: GhRunner = (args, cwd) => {
    dir = cwd;
    origin ||= execFileSync("git", ["remote", "get-url", "origin"], { cwd, encoding: "utf8" }).trim();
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
    if (args[0] === "api" && /\/actions\/runs\?head_sha=[0-9a-f]+$/.test(args[2]!)) {
      jobs = ci.length > 1 ? ci.shift()! : ci[0]!;
      if (!jobs.length) return "";
      const done = jobs.every((j) => j.status === "completed");
      const conclusion = !done ? null : jobs.every((j) => j.conclusion === "success") ? "success" : "failure";
      return JSON.stringify({ id: 42, name: "CI", status: done ? "completed" : "in_progress", conclusion });
    }
    if (args[0] === "api" && args[2] === "repos/{owner}/{repo}/actions/runs/42/jobs") return jobs.map((j) => JSON.stringify(j)).join("\n");
    if (args[0] === "api" && /\/commits\/[0-9a-f]+\/statuses$/.test(args[2]!)) return "";
    if (args[0] === "api" && args.includes("--paginate")) {
      return comments.filter((c) => c.body.startsWith(REVIEW_COMMENT_MARKER)).map((c) => JSON.stringify(c)).join("\n");
    }
    if (args[0] === "pr" && args[1] === "view") {
      const pr = prs.find((p) => String(p.number) === args[2])!;
      const sha = execFileSync("git", ["rev-parse", `refs/remotes/origin/${pr.head}`], { cwd: dir, encoding: "utf8" }).trim();
      // GitHub's rollup can come from a commit other than the head (the PR's last by date): land mustn't read it.
      return JSON.stringify({ headRefOid: sha, statusCheckRollup: [], title: "Topic", body: "Why.\n" });
    }
    if (args[0] === "run" && args[1] === "view") {
      return ["npm ci", "\u001b[31ma.ts(1,2): error TS1\u001b[0m"].map((said) => `unit-tests\tRun tests\t2026-01-02T03:04:05.678Z ${said}`).join("\n");
    }
    throw new Error(`unexpected gh ${args.join(" ")}`);
  };
  return {
    gh,
    prs,
    get merges() {
      return origin ? execFileSync("git", ["rev-list", "--merges", "--first-parent", "main"], { cwd: origin, encoding: "utf8" }).split("\n").filter(Boolean) : [];
    },
  };
}

// Jobs of the head commit's run, as the REST API reports them.
const passed = [{ name: "unit-tests", status: "completed", conclusion: "success" }];
const running = [{ name: "unit-tests", status: "in_progress", conclusion: "" }];
const failed = [{ name: "unit-tests", status: "completed", conclusion: "failure" }];
const noSleep = async () => {};

describe("landReview", () => {
  it("has the site save the review once it's merged, and lands all the same when that fails", async () => {
    const { dir, git, site } = setup();
    const mainWhenSaved: string[] = [];
    const saveLanded = async () => {
      mainWhenSaved.push(git("rev-parse", "origin/main"));
      throw new Error("the site is gone");
    };
    const lines: string[] = [];
    const { merged } = await landReview({ repo: dir, site: { ...site, saveLanded }, gh: fakeGh([passed]).gh, sleep: noSleep, log: (l) => lines.push(l) });
    expect(mainWhenSaved).toEqual([git("rev-parse", "origin/main")]);
    expect(git("rev-parse", "origin/main^2")).toBe(merged[0]!.commit);
    expect(lines.join("\n")).toContain("Couldn't save .'s review: the site is gone");
    expect(git("branch", "--show-current")).toBe("main");
  });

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
    const before = git("rev-parse", "main^1");
    const tip = git("rev-parse", "main^2");
    expect(github.merges).toEqual([git("rev-parse", "main")]);
    expect(git("log", "-1", "--format=%P", tip)).toBe(before);
    expect(git("log", "-1", "--format=%B", "main")).toBe("Topic (#1)\n\nWhy.");
    expect(git("ls-remote", "--heads", "origin", "topic-squashed")).toBe("");
    expect(result.merged).toEqual([{ repo: ".", url: "https://github.com/acme/widget/pull/1", commit: tip }]);
    expect(git("branch", "--show-current")).toBe("main");
    expect(git("rev-parse", "main")).toBe(git("rev-parse", "origin/main"));
    expect(git("branch", "--list", "topic", "topic-squashed")).toBe("");
  });

  it("reports how long each step took, and records it in the git dir", async () => {
    const { dir, git, site } = setup();
    let clock = 0;
    const lines: string[] = [];
    const result = await landReview({
      repo: dir,
      site,
      gh: fakeGh([passed]).gh,
      checks: [{ repo: null, command: "typecheck" }],
      runCheck: () => ((clock += 90_000), true),
      sleep: noSleep,
      now: () => clock,
      log: (line) => lines.push(line),
    });
    expect(result.timings.map((t) => t.step)).toEqual(["publish", "conflict check", "local checks", "CI", "merge", "save reviews", "clean up"]);
    expect(result.timings.find((t) => t.step === "local checks")?.ms).toBe(90_000);
    expect(lines.at(-1)).toMatch(/^\nTime: .*local checks 1m 30s.* total 1m 30s$/);
    const recorded = readFileSync(path.join(dir, git("rev-parse", "--git-dir"), "saf-land-timings.jsonl"), "utf8");
    expect(JSON.parse(recorded.trim())).toMatchObject({ outcome: "landed", total_ms: 90_000 });
  });

  it("brings uncommitted changes along to main, and keeps a branch with commits made after the land", async () => {
    const { dir, git, site, commit } = setup();
    let landedOnce = false;
    const github = fakeGh([passed]);
    const gh: GhRunner = (args, cwd) => {
      const out = github.gh(args, cwd);
      // A commit made on the branch while land waits on CI, after it published.
      if (args.includes("title,body") && !landedOnce) {
        landedOnce = true;
        commit("b.txt", "b\n");
      }
      return out;
    };
    writeFileSync(path.join(dir, "a.txt"), "work in progress\n");
    await landReview({ repo: dir, site, gh, sleep: noSleep });
    expect(git("branch", "--show-current")).toBe("main");
    expect(readFileSync(path.join(dir, "a.txt"), "utf8")).toBe("work in progress\n");
    expect(git("branch", "--list", "topic")).toContain("topic");
  });

  /** Runs `act` in the middle of landing, just before the merge is made. */
  const beforeMerge = (gh: GhRunner, act: () => void): GhRunner => (args, cwd) => {
    if (args.includes("title,body")) act();
    return gh(args, cwd);
  };

  it("merges onto what landed on main while it waited", async () => {
    const { dir, git, site } = setup();
    const github = fakeGh([passed]);
    const other = () => {
      const tree = execFileSync("git", ["rev-parse", "main^{tree}"], { cwd: dir, encoding: "utf8" }).trim();
      git("push", "--quiet", "origin", `${git("commit-tree", tree, "-p", "main", "-m", "meanwhile")}:refs/heads/main`);
    };
    await landReview({ repo: dir, site, gh: beforeMerge(github.gh, other), sleep: noSleep });
    expect(git("log", "-1", "--format=%s", "origin/main^1")).toBe("meanwhile");
    expect(git("show", "origin/main:a.txt")).toBe("a1");
  });

  it("merges nothing, and keeps the PR's branch, when that has moved past what CI checked", async () => {
    const { dir, git, site } = setup();
    const github = fakeGh([passed]);
    const other = () => void git("push", "--quiet", "--force", `${dir}/../remote.git`, "main:refs/heads/topic-squashed");
    await expect(landReview({ repo: dir, site, gh: beforeMerge(github.gh, other), sleep: noSleep })).rejects.toThrow(/refused, so it wasn't merged/);
    expect(github.merges).toEqual([]);
    expect(git("ls-remote", "--heads", "origin", "topic-squashed")).not.toBe("");
  });

  it("waits for a yes before pushing the branch and, once CI has passed, before merging", async () => {
    const { dir, git, site } = setup();
    const github = fakeGh([passed]);
    const asked: { step: LandStep; onGithub: string; merges: number }[] = [];
    const confirm = async (step: LandStep) => void asked.push({ step, onGithub: git("ls-remote", "--heads", "origin", "topic-squashed"), merges: github.merges.length });
    const { merged } = await landReview({ repo: dir, site, gh: github.gh, confirm, sleep: noSleep });
    const tip = merged[0]!.commit;
    const both = { branch: "topic-squashed", base: "main", commit: tip, commits: [{ hash: tip, subject: "A" }] };
    expect(asked.map(({ step }) => step)).toMatchObject([
      { ...both, action: "push", checks: [], pull_request: null },
      { ...both, action: "merge", checks: ["unit-tests"], pull_request: "https://github.com/acme/widget/pull/1" },
    ]);
    expect(asked[0]!.onGithub).toBe("");
    expect(asked[1]!.merges).toBe(0);
  });

  it.each(["push", "merge"])("does nothing more when the answer to a %s is no", async (action) => {
    const { dir, git, site } = setup();
    const github = fakeGh([passed]);
    const confirm = async (step: LandStep) => {
      if (step.action === action) throw new Error("Cancelled.");
    };
    await expect(landReview({ repo: dir, site, gh: github.gh, confirm, sleep: noSleep })).rejects.toThrow("Cancelled.");
    expect(github.merges).toEqual([]);
    expect(git("ls-remote", "--heads", "origin", "topic-squashed") === "").toBe(action === "push");
  });

  it("says so when the developer's key wasn't released for the merge", async () => {
    const { dir, site } = setup();
    const github = fakeGh([passed]);
    const noKey = () => {
      const hook = path.join(dir, "../remote.git/hooks/pre-receive");
      writeFileSync(hook, '#!/bin/sh\necho "sign_and_send_pubkey: signing failed for ED25519 from agent" >&2\nexit 1\n', { mode: 0o755 });
    };
    await expect(landReview({ repo: dir, site, gh: beforeMerge(github.gh, noKey), sleep: noSleep })).rejects.toThrow(/wasn't merged: the use of your SSH key wasn't approved/);
    expect(github.merges).toEqual([]);
  });

  it("doesn't take a run for passed while a job of it is yet to start", async () => {
    const { dir, site } = setup();
    const github = fakeGh([passed]);
    let polls = 0;
    const gh: GhRunner = (args, cwd) => {
      const out = github.gh(args, cwd);
      return args[2]?.includes("?head_sha=") && ++polls < 3 ? JSON.stringify({ ...JSON.parse(out), status: "in_progress", conclusion: null }) : out;
    };
    await landReview({ repo: dir, site, gh, sleep: noSleep });
    expect(polls).toBeGreaterThanOrEqual(3);
  });

  it("stops waiting for CI when someone merges the PR themselves", async () => {
    const { dir, site } = setup();
    const github = fakeGh([running]);
    const gh = (args: string[], cwd?: string) => {
      const out = github.gh(args, cwd as never);
      return args[1] === "view" ? JSON.stringify({ ...JSON.parse(out), state: "MERGED" }) : out;
    };
    await expect(landReview({ repo: dir, site, gh, sleep: noSleep })).rejects.toThrow(MergedElsewhereError);
    expect(github.merges).toEqual([]);
  });

  it("merges nothing when a local check fails", async () => {
    const { dir, site } = setup();
    const github = fakeGh([passed]);
    await expect(
      landReview({ repo: dir, site, gh: github.gh, checks: [{ repo: null, command: "typecheck" }], runCheck: () => false, sleep: noSleep }),
    ).rejects.toThrow(/Local check failed: typecheck/);
    expect(github.merges).toEqual([]);
  });

  it("stops before the local checks when the squash conflicts with the base", async () => {
    const { dir, git, site, commit } = setup();
    // main moves on, changing what the branch changed.
    git("checkout", "--quiet", "main");
    commit("a.txt", "a on main\n");
    git("push", "--quiet", "origin", "main");
    git("checkout", "--quiet", "topic");
    const github = fakeGh([passed]);
    const ran: string[] = [];
    await expect(
      landReview({ repo: dir, site, gh: github.gh, checks: [{ repo: null, command: "typecheck" }], runCheck: (c) => (ran.push(c), true), sleep: noSleep }),
    ).rejects.toThrow(/topic-squashed conflicts with origin\/main in a\.txt.*Merge main into the branch/);
    expect(ran).toEqual([]);
    expect(github.merges).toEqual([]);
  });

  it("stops waiting when GitHub says the PR conflicts", async () => {
    const { dir, site } = setup();
    const github = fakeGh([]);
    const gh: GhRunner = (args, cwd) =>
      args[0] === "pr" && args[1] === "view" ? JSON.stringify({ ...JSON.parse(github.gh(args, cwd)), mergeable: "CONFLICTING" }) : github.gh(args, cwd);
    await expect(landReview({ repo: dir, site, gh, sleep: noSleep })).rejects.toThrow(/conflicts with its base, so GitHub won't run CI/);
    expect(github.merges).toEqual([]);
  });

  it("merges nothing when CI fails", async () => {
    const { dir, site } = setup();
    const github = fakeGh([running, failed]);
    await expect(landReview({ repo: dir, site, gh: github.gh, sleep: noSleep })).rejects.toThrow(/CI failed on .*unit-tests/);
    expect(github.merges).toEqual([]);
  });

  const failedInRun = [
    { name: "smoke-test", status: "completed", conclusion: "failure" },
  ];

  it("says what failed in CI, without GitHub's prefixes and colors", async () => {
    const { dir, site } = setup();
    const said: string[] = [];
    await expect(landReview({ repo: dir, site, gh: fakeGh([failedInRun]).gh, sleep: noSleep, log: (line) => said.push(line) })).rejects.toThrow("CI failed");
    expect(said).toContain("\nWhat failed in CI:\nnpm ci\na.ts(1,2): error TS1\n");
  });

  it("on retry, waits for the jobs re-run on GitHub and merges once they pass", async () => {
    const { dir, site } = setup();
    // The old failure is still reported right after that: it mustn't ask again.
    const github = fakeGh([failedInRun, failedInRun, running, passed]);
    const asked: string[] = [];
    await landReview({
      repo: dir,
      site,
      gh: github.gh,
      sleep: noSleep,
      onCiFailure: async (failure) => (asked.push(failure.message), "retry"),
    });
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatch(/CI failed on .*smoke-test/);
    expect(github.merges).toHaveLength(1);
  });

  it("on skip, merges despite the failure", async () => {
    const { dir, site } = setup();
    const github = fakeGh([failed]);
    await landReview({ repo: dir, site, gh: github.gh, sleep: noSleep, onCiFailure: async () => "skip" });
    expect(github.merges).toHaveLength(1);
  });

  it("on quit, merges nothing", async () => {
    const { dir, site } = setup();
    const github = fakeGh([failed]);
    await expect(
      landReview({ repo: dir, site, gh: github.gh, sleep: noSleep, onCiFailure: async () => "quit" }),
    ).rejects.toThrow(/CI failed/);
    expect(github.merges).toEqual([]);
  });
});

describe("landReview approval", () => {
  it("waits for the reviewer to approve the published head, notifying once, then merges", async () => {
    const { dir, git, site } = setup();
    const head = git("rev-parse", "HEAD");
    let approval: { head: string; approved_at: string } | null = { head: "0000000000", approved_at: "2026-12-16T00:00:00.000Z" };
    const approving: ReviewSite = { ...site, getNarrative: async () => ({ ...(await site.getNarrative())!, approval }) };
    const github = fakeGh([passed]);
    const notes: string[] = [];
    let polls = 0;
    const result = await landReview({
      repo: dir,
      site: approving,
      gh: github.gh,
      approval: { notify: (m) => notes.push(m) },
      // The reviewer approves after a few polls.
      sleep: async () => {
        if (++polls === 3) approval = { head, approved_at: "2026-12-16T01:00:00.000Z" };
      },
    });
    expect(notes).toEqual([`Ready to land: approve . at ${head.slice(0, 8)} on the Review page`]);
    expect(result.timings.map((t) => t.step)).toContain("approval");
    expect(github.merges).toHaveLength(1);
  });

  it("stops when the reviewer approved commits made after publishing", async () => {
    const { dir, site, commit } = setup();
    let later = "";
    const approving: ReviewSite = {
      ...site,
      getNarrative: async () => ({ ...(await site.getNarrative())!, approval: later ? { head: later, approved_at: "2026-12-16T00:00:00.000Z" } : null }),
    };
    const github = fakeGh([passed]);
    await expect(
      landReview({
        repo: dir,
        site: approving,
        gh: github.gh,
        approval: { notify: () => {} },
        sleep: async () => {
          later ||= commit("b.txt", "b\n");
        },
        noCleanup: true,
      }),
    ).rejects.toThrow(/has commits the published PR .* doesn't. Land again/);
    expect(github.merges).toEqual([]);
  });
});

describe("onlyRepointedToSameFiles", () => {
  /** A product with a nested submodule repo at `sub`, recorded as a gitlink. */
  function product() {
    const root = mkdtempSync(path.join(tmpdir(), "land-repoint-"));
    const sub = path.join(root, "sub");
    const run = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", env }).trim();
    run(root, "init", "--quiet", "-b", "main");
    execFileSync("mkdir", [sub]);
    run(sub, "init", "--quiet", "-b", "main");
    const subCommit = (file: string, body: string) => {
      writeFileSync(path.join(sub, file), body);
      run(sub, "add", file);
      run(sub, "commit", "--quiet", "--no-verify", "-m", file);
      return run(sub, "rev-parse", "HEAD");
    };
    const point = (sha: string, extra?: string) => {
      run(root, "update-index", "--add", "--cacheinfo", `160000,${sha},sub`);
      if (extra) {
        writeFileSync(path.join(root, extra), extra);
        run(root, "add", extra);
      }
      run(root, "commit", "--quiet", "--no-verify", "-m", `point at ${sha}`);
      return run(root, "rev-parse", "HEAD");
    };
    subCommit("base.txt", "base\n");
    run(sub, "checkout", "--quiet", "-b", "topic");
    const tip = subCommit("feature.txt", "feature\n");
    run(sub, "checkout", "--quiet", "main");
    const mergeTopic = () => {
      run(sub, "merge", "--quiet", "--no-ff", "--no-edit", "topic");
      return run(sub, "rev-parse", "HEAD");
    };
    return { root, tip, point, subCommit, mergeTopic };
  }

  it("is true when the pointer moves to a merge with the files that were checked", () => {
    const p = product();
    const before = p.point(p.tip);
    const after = p.point(p.mergeTopic());
    expect(onlyRepointedToSameFiles(p.root, before, after, [{ path: "sub", checkedTip: p.tip }])).toBe(true);
  });

  it("is false when the submodule's base moved on before the merge", () => {
    const p = product();
    const before = p.point(p.tip);
    p.subCommit("other.txt", "landed meanwhile\n");
    const after = p.point(p.mergeTopic());
    expect(onlyRepointedToSameFiles(p.root, before, after, [{ path: "sub", checkedTip: p.tip }])).toBe(false);
  });

  it("is false when other files changed too", () => {
    const p = product();
    const before = p.point(p.tip);
    const after = p.point(p.mergeTopic(), "app.txt");
    expect(onlyRepointedToSameFiles(p.root, before, after, [{ path: "sub", checkedTip: p.tip }])).toBe(false);
  });
});

describe("landBranch", () => {
  /** On main with work in progress, `topic` not checked out, and approved at `approved`. */
  function approvedSetup({ approved, ci = [running, passed] }: { approved?: string; ci?: Parameters<typeof fakeGh>[0] } = {}) {
    const { dir, git, site, commit } = setup();
    const head = git("rev-parse", "topic");
    git("checkout", "--quiet", "-b", "mine", "main");
    commit("mine.txt", "mine\n");
    writeFileSync(path.join(dir, "a.txt"), "unsaved\n");
    const approvedSite: ReviewSite = {
      ...site,
      getNarrative: async () => ({ ...(await site.getNarrative())!, approval: { head: approved ?? head, approved_at: "" } }),
    };
    const lines: string[] = [];
    const github = fakeGh(ci);
    const signIn = vi.fn();
    const land = () =>
      landBranch({ signIn, repo: dir, branch: "topic", site: approvedSite, gh: github.gh, sleep: noSleep, log: (line) => lines.push(line) });
    return { dir, git, land, lines, github, signIn };
  }

  it("lands a branch that isn't checked out, leaving the checkout as it was", async () => {
    const { dir, git, land, lines } = approvedSetup();
    await land();
    expect(git("show", "origin/main:a.txt")).toBe("a1");
    expect(git("rev-parse", "main")).toBe(git("rev-parse", "origin/main"));
    expect(git("branch", "--show-current")).toBe("mine");
    expect(readFileSync(path.join(dir, "a.txt"), "utf8")).toBe("unsaved\n");
    expect(existsSync(path.join(dir, "mine.txt"))).toBe(true);
    expect(git("worktree", "list").split("\n")).toHaveLength(1);
    expect(lines.at(-1)).toBe("Landed. Your main has it too.");
  });

  it("pushes nothing until the branch is approved as it is now", async () => {
    const { land, github, signIn } = approvedSetup({ approved: "0123456789" });
    await expect(land()).rejects.toThrow("Approve topic as it is now");
    expect(github.prs).toEqual([]);
    expect(signIn).not.toHaveBeenCalled();
  });

  it("stops where it waits for CI, merging nothing and cleaning up", async () => {
    const { dir, git, site } = setup();
    const approved: ReviewSite = { ...site, getNarrative: async () => ({ ...(await site.getNarrative())!, approval: { head: git("rev-parse", "topic"), approved_at: "" } }) };
    git("checkout", "--quiet", "main");
    const github = fakeGh([running]);
    const sleep = async () => {
      throw new Error("Cancelled.");
    };
    await expect(landBranch({ repo: dir, branch: "topic", site: approved, gh: github.gh, sleep, log: () => {} })).rejects.toThrow("Cancelled.");
    expect(github.merges).toEqual([]);
    expect(git("worktree", "list").split("\n")).toHaveLength(1);
  });

  it("waits for a yes before it signs in, and pushes nothing when that's no", async () => {
    const { dir, git, github, signIn } = approvedSetup();
    const asked: LandStep[] = [];
    const confirm = async (step: LandStep) => {
      asked.push(step);
      throw new Error("Cancelled.");
    };
    const site = { ...setup().site, getNarrative: async () => ({ base: "main", approval: { head: git("rev-parse", "topic") } }) as never };
    await expect(landBranch({ signIn, confirm, repo: dir, branch: "topic", site, gh: github.gh, sleep: noSleep, log: () => {} })).rejects.toThrow("Cancelled.");
    expect(asked).toMatchObject([{ action: "sign-in", branch: "topic", base: "main" }]);
    expect(signIn).not.toHaveBeenCalled();
  });

  it("pushes nothing when it can't sign in", async () => {
    const { land, github, signIn } = approvedSetup();
    signIn.mockImplementation(() => {
      throw new Error("denied");
    });
    await expect(land()).rejects.toThrow("denied");
    expect(github.prs).toEqual([]);
  });

  /** `topic` also moves a submodule, from `from` to `to`: `new` is the newer of two commits on its main, `own` isn't on it. */
  function movesSubmodule(from: "old" | "new", to: "old" | "new" | "own") {
    const { dir, git, site } = setup();
    const sub = path.join(dir, "sub");
    const run = (...args: string[]) => execFileSync("git", args, { cwd: sub, encoding: "utf8", env }).trim();
    execFileSync("git", ["init", "--quiet", "--bare", "-b", "main", `${dir}-sub.git`]);
    execFileSync("git", ["init", "--quiet", "-b", "main", sub]);
    const make = (name: string) => (run("commit", "--quiet", "--allow-empty", "-m", name), run("rev-parse", "HEAD"));
    const commits = { old: make("old"), new: make("new"), own: "" };
    run("remote", "add", "origin", `${dir}-sub.git`);
    run("push", "--quiet", "origin", "main");
    commits.own = make("own");
    const point = (at: keyof typeof commits) => {
      git("update-index", "--add", "--cacheinfo", `160000,${commits[at]},sub`);
      git("commit", "--quiet", "--no-verify", "-m", `sub at ${at}`);
      return git("rev-parse", "HEAD");
    };
    git("checkout", "--quiet", "main");
    point(from);
    git("push", "--quiet", "origin", "main");
    git("checkout", "--quiet", "topic");
    git("rebase", "--quiet", "main");
    const code = git("rev-parse", "HEAD");
    const head = point(to);
    git("checkout", "--quiet", "main");
    const moving: ReviewSite = {
      ...site,
      getNarrative: async () => {
        const narrative = (await site.getNarrative())!;
        return { ...narrative, bundles: [{ ...narrative.bundles[0]!, commits: [code, head] }], approval: { head, approved_at: "" } };
      },
    };
    const github = fakeGh([running, passed]);
    const lines: string[] = [];
    const land = () => landBranch({ repo: dir, branch: "topic", site: moving, gh: github.gh, sleep: noSleep, log: (line) => lines.push(line) });
    return { git, land, commits, github, run, lines };
  }

  it("lands a submodule moving forward on its main branch", async () => {
    const { git, land, commits } = movesSubmodule("old", "new");
    await land();
    expect(git("rev-parse", "origin/main:sub")).toBe(commits.new);
    expect(git("show", "origin/main:a.txt")).toBe("a1");
  });

  it.each(["main", ""])("moves the submodule's checkout too, on branch %j", async (branch) => {
    const { git, land, commits, run, lines } = movesSubmodule("old", "new");
    run("reset", "--quiet", "--hard", commits.old);
    if (!branch) run("checkout", "--quiet", "--detach");
    await land();
    expect(run("rev-parse", "HEAD")).toBe(commits.new);
    expect(run("branch", "--show-current")).toBe(branch);
    expect(git("status", "--porcelain")).toBe("");
    expect(lines.at(-1)).toBe("Landed. Your main has it too.");
  });

  it("leaves a submodule with work of its own where it is, and says so", async () => {
    const { land, commits, run, lines } = movesSubmodule("old", "new");
    await land();
    expect(run("rev-parse", "HEAD")).toBe(commits.own);
    expect(lines.at(-1)).toContain("Your sub has work of its own");
  });

  it.each([["old", "own"], ["new", "old"]] as const)("won't move a submodule from %s to %s", async (from, to) => {
    const { land, github } = movesSubmodule(from, to);
    await expect(land()).rejects.toThrow("isn't further along its main branch");
    expect(github.prs).toEqual([]);
  });

  it("merges nothing, and tidies up, when CI fails", async () => {
    const { git, land, github } = approvedSetup({ ci: [failed] });
    const main = git("rev-parse", "origin/main");
    await expect(land()).rejects.toThrow("CI failed");
    expect(github.merges).toEqual([]);
    expect(git("rev-parse", "origin/main")).toBe(main);
    expect(git("worktree", "list").split("\n")).toHaveLength(1);
  });
});

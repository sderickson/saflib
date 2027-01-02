import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DeployDiff } from "@saflib/deploy-cli";
import type { DeployPlan } from "@saflib/dev-site-runner/lib/deploy-messages";
import { deployDirs, missingAssets } from "./deploy-checkout.ts";
import { deployRepo, type DeployOptions } from "./deploy-repo.ts";

let root: string;
let repo: string;
/** What each deploy package's server runs, as a commit; with none, it was never deployed. */
let production: Record<string, string>;
let unchanged: string[];
/** What the image in every package is built from. */
let sources: string[];

const git = (...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8" }).trim();
const write = (file: string, text: string) => {
  mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  writeFileSync(path.join(repo, file), text);
};
const commit = (message: string) => {
  git("add", "-A");
  git("commit", "-q", "-m", message);
  return git("rev-parse", "HEAD");
};
const push = () => git("push", "-q", "origin", "main");

beforeEach(() => {
  root = realpathSync(mkdtempSync(path.join(tmpdir(), "deploy-repo-")));
  repo = path.join(root, "store");
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", path.join(root, "origin")]);
  execFileSync("git", ["init", "-q", "-b", "main", repo]);
  git("remote", "add", "origin", path.join(root, "origin"));
  write(".gitignore", ".env.*.secrets\n");
  for (const dir of ["deploy", "blog/deploy", "shop/deploy"]) {
    write(`${dir}/env.remote`, "SSH_HOSTNAME=nowhere\n");
    write(`${dir}/remote-assets/docker-compose.prod.yaml`, "services:\n  http:\n    env_file: [./.env.app.secrets]\n");
    write(`${dir}/remote-assets/.env.app.secrets`, `KEY=${dir}`);
  }
  write("shop/deploy/package.json", JSON.stringify({ scripts: { "full-deploy": "saf-deploy release && saf-deploy exec ./wait.sh" } }));
  const first = commit("first");
  push();
  production = { deploy: first, "blog/deploy": first, "shop/deploy": first };
  unchanged = [];
  sources = [""];
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

async function deploy(options: Partial<DeployOptions> = {}) {
  const ran: string[] = [];
  const plans: DeployPlan[] = [];
  let checkout = "";
  const dirOf = (deployDir: string) => path.relative(checkout, deployDir);
  const result = await deployRepo({
    repo,
    branch: null,
    log: () => {},
    confirmCompare: async () => {},
    connect: async () => async () => {},
    confirm: async (plan) => void plans.push(plan),
    diff: async (deployDir) => {
      checkout = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: deployDir, encoding: "utf8" }).trim();
      const dir = dirOf(realpathSync(deployDir));
      const deployed = production[dir] ?? null;
      const changed = !unchanged.includes(dir);
      return { images: [{ image: "app", local: ["b"], deployed: deployed ? ["a"] : [], sources, changed }], assets: { local: "b", deployed: deployed && "a", changed: false }, deployedCommit: deployed, changed } satisfies DeployDiff;
    },
    run: async (deployDir, args) => {
      ran.push(`${dirOf(realpathSync(deployDir))}: ${args.join(" ")} with ${readFileSync(path.join(deployDir, "remote-assets/.env.app.secrets"), "utf8")}`);
    },
    ...options,
  });
  return { result, ran, plan: plans[0], checkout };
}

const approved = (head: string) => ({ name: "topic", site: { getNarrative: async () => ({ base: "main", approval: { head } }) as never } });

describe("deployRepo", () => {
  it("deploys what changed, the platform first, from a clean checkout with the developer's secrets", async () => {
    write("shop/new.ts", "");
    const head = commit("more");
    push();
    write("shop/half-done.ts", "");
    unchanged = ["blog/deploy"];
    const { result, ran, plan, checkout } = await deploy({
      confirm: async () => {
        const [clean] = git("worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree ")).slice(1);
        expect(readdirSync(path.join(clean!.slice(9), "shop"))).toEqual(["deploy", "new.ts"]);
      },
    });
    expect(plan).toBeUndefined();
    expect(ran).toEqual(["deploy: release with KEY=deploy", "shop/deploy: release with KEY=shop/deploy", "shop/deploy: exec ./wait.sh with KEY=shop/deploy"]);
    expect(result).toEqual({ commit: head, same: [] });
    expect(existsSync(checkout)).toBe(false);
    expect(git("worktree", "list").split("\n")).toHaveLength(1);
  });

  it("asks nothing when production has it all, and says what it's the same as", async () => {
    const first = production.deploy!;
    production["blog/deploy"] = `${first}-dirty`; // From a terminal, with something that made no difference.
    write("notes.md", "");
    const head = commit("notes");
    push();
    unchanged = ["deploy", "blog/deploy", "shop/deploy"];
    const confirm = vi.fn();
    const { result, ran } = await deploy({ confirm });
    expect(confirm).not.toHaveBeenCalled();
    expect(ran).toEqual([]);
    expect(result).toEqual({ commit: head, same: [first, `${first}-dirty`] });
  });

  it("leaves out what was never deployed", async () => {
    delete production["blog/deploy"];
    const { plan, ran } = await deploy();
    expect(plan!.skipped).toEqual(["blog/deploy"]);
    expect(ran.join()).not.toContain("blog/deploy");
  });

  it("deploys a branch only as it was approved, even if that's withdrawn during the check", async () => {
    await expect(deploy({ branch: approved("") })).rejects.toThrow("There's no branch topic");
    git("checkout", "-q", "-b", "topic");
    write("shop/new.ts", "");
    const head = commit("topic");
    await expect(deploy({ branch: approved(production.deploy!) })).rejects.toThrow("Approve topic as it is now");
    expect((await deploy({ branch: approved(head) })).plan!.commit).toBe(head);
    let approval = head;
    const branch = { name: "topic", site: { getNarrative: async () => ({ base: "main", approval: { head: approval } }) as never } };
    await expect(deploy({ branch, confirm: async () => void (approval = "") })).rejects.toThrow("Nothing was deployed");
  });

  it("warns about migrations, work it would take out, and uncommitted changes in production", async () => {
    git("checkout", "-q", "-b", "topic");
    write("shop/db/migrations/0002_orders.sql", "");
    const head = commit("orders");
    expect((await deploy({ branch: approved(head) })).plan!.warnings).toEqual([expect.stringMatching(/changes a database.*0002_orders\.sql/)]);

    // Main, while the branch is being tried out.
    production["shop/deploy"] = `${head}-dirty`;
    expect((await deploy()).plan!.warnings).toEqual([expect.stringContaining("uncommitted changes"), expect.stringMatching(/takes out work.*orders/)]);

    // Once it has landed, squashed, there's nothing to take out.
    production["shop/deploy"] = head;
    git("checkout", "-q", "main");
    git("merge", "-q", "--no-ff", "-m", "Merge", git("commit-tree", "-p", "main", "-m", "Orders", `${head}^{tree}`));
    push();
    expect((await deploy()).plan!.warnings).toEqual([expect.stringContaining("changes a database")]);

    production["shop/deploy"] = "0".repeat(40);
    expect((await deploy()).plan!.warnings.join()).toContain("isn't in your checkout");
  });

  it("only warns about migrations in what it deploys", async () => {
    write("tools/db/migrations/0003_tools.sql", "");
    write("shop/db/migrations/0002_orders.sql", "");
    commit("migrations");
    push();
    sources = ["shop/db", "shop/http"];
    expect((await deploy()).plan!.warnings).toEqual([expect.stringMatching(/undo: shop\/db\/migrations\/0002_orders\.sql\.$/)]);
    sources = ["shop/http"];
    expect((await deploy()).plan!.warnings).toEqual([]);
  });

  it("stops when a secrets file is missing, or a script does something else", async () => {
    rmSync(path.join(repo, "blog/deploy/remote-assets/.env.app.secrets"));
    await expect(deploy()).rejects.toThrow("blog/deploy/remote-assets lacks .env.app.secrets");
    write("blog/deploy/remote-assets/.env.app.secrets", "");
    write("blog/deploy/package.json", JSON.stringify({ scripts: { "full-deploy": "saf-deploy release && rm -rf x" } }));
    commit("odd");
    push();
    await expect(deploy()).rejects.toThrow("only a terminal can");
  });

  it("says how far it got when one fails, and starts no more", async () => {
    const run = vi.fn(async (deployDir: string) => {
      if (deployDir.endsWith("blog/deploy")) throw new Error("ssh exited with 1");
    });
    await expect(deploy({ run })).rejects.toThrow(/Deploying blog\/deploy failed: ssh exited with 1\. Deployed before it: deploy\. Not started: shop\/deploy\./);
    expect(git("worktree", "list").split("\n")).toHaveLength(1);
  });

  it("has each submodule as the commit has it, not as the developer's is", async () => {
    const lib = path.join(repo, "lib");
    const inLib = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: lib, encoding: "utf8" }).trim();
    execFileSync("git", ["init", "-q", "-b", "main", lib]);
    inLib("commit", "-q", "--allow-empty", "-m", "lib");
    git("add", "lib");
    commit("add lib");
    push();
    mkdirSync(path.join(lib, "db/migrations"), { recursive: true });
    writeFileSync(path.join(lib, "db/migrations/1.sql"), "");
    inLib("add", "-A");
    inLib("commit", "-q", "-m", "unfinished");
    const seen: string[][] = [];
    await deploy({ confirm: async (plan) => void seen.push(plan.warnings), run: async (deployDir) => void seen.push(readdirSync(path.join(deployDir.replace(/store\/.*/, "store"), "lib"))) });
    expect(seen[0]).toEqual([]);
    expect(seen[1]).toEqual([".git"]);
    expect(inLib("worktree", "list").split("\n")).toHaveLength(1);

    production["shop/deploy"] = git("rev-parse", "main");
    commit("move lib");
    push();
    expect((await deploy()).plan!.warnings).toEqual([expect.stringContaining("lib/db/migrations/1.sql")]);
  });

  it("stops before the next deploy when it's cancelled during one, and says what's been deployed", async () => {
    const stop = new AbortController();
    const run = vi.fn(async () => stop.abort());
    await expect(deploy({ signal: stop.signal, run })).rejects.toThrow("Cancelled. Deployed before that: deploy. As they were: blog/deploy, shop/deploy.");
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("asks before each time it connects, and connects to all it needs before it starts", async () => {
    write("blog/deploy/env.remote", "SSH_HOSTNAME=elsewhere\n");
    commit("move the blog");
    push();
    unchanged = ["blog/deploy"];
    const order: string[] = [];
    await deploy({
      confirmCompare: async ({ servers }) => void order.push(`compare ${servers}?`),
      confirm: async ({ servers }) => void order.push(`deploy ${servers}?`),
      connect: async (servers) => {
        order.push(`connect ${servers}`);
        return async () => void order.push("disconnect");
      },
      run: async () => void order.push("run"),
    });
    expect(order).toEqual(["compare nowhere,elsewhere?", "connect nowhere,elsewhere", "disconnect", "deploy nowhere?", "connect nowhere", "run", "run", "run", "disconnect"]);
  });

  it("doesn't connect when the answer is no, and disconnects when a deploy fails", async () => {
    const connect = vi.fn();
    await expect(deploy({ connect, confirmCompare: async () => Promise.reject(new Error("Cancelled.")) })).rejects.toThrow("Cancelled.");
    expect(connect).not.toHaveBeenCalled();
    const disconnect = vi.fn(async () => {});
    await expect(deploy({ connect: async () => disconnect, run: async () => Promise.reject(new Error("unhealthy")) })).rejects.toThrow("unhealthy");
    expect(disconnect).toHaveBeenCalledTimes(2);
  });

  it("deploys nothing once it's called off", async () => {
    const stop = new AbortController();
    const run = vi.fn();
    await expect(deploy({ signal: stop.signal, run, confirm: async () => stop.abort(new Error("Cancelled.")) })).rejects.toThrow("Cancelled.");
    expect(run).not.toHaveBeenCalled();
  });
});

it("finds what compose files need, in each way they say it", () => {
  const dir = path.join(repo, "deploy");
  write("deploy/remote-assets/docker-compose.prod.yaml", "services:\n  a:\n    env_file:\n      - path: ./maybe\n        required: false\n      - ./.env.gone\n    volumes: [./release:/r, ./conf/x.yml:/x, data:/d]\n  b:\n    env_file: other\n");
  expect(missingAssets(dir)).toEqual([".env.gone", "conf/x.yml", "other"]);
  expect(deployDirs(repo)).toEqual(["deploy", "blog/deploy", "shop/deploy"]);
});

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Deployments } from "./deployments.ts";

const COMMIT = "c0ffee";
/** Stands in for the deploy command: sends a plan, waits, then "deploys". */
const COMMAND = `
  const plan = { commit: "${COMMIT}", deploys: [], servers: ["box"], skipped: [], warnings: [] };
  console.log(process.argv.slice(1).join(" "));
  const stop = () => { console.log("cleaned up"); process.send({ type: "cancelled" }, () => process.exit(1)); };
  process.on("SIGTERM", stop);
  process.once("message", () => {
  process.send({ type: "plan", plan });
  process.on("message", (message) => {
    process.off("SIGTERM", stop);
    process.on("SIGTERM", () => {});
    console.log(message);
    setTimeout(() => process.send({ type: "deployed", commit: plan.commit, same: ["old"] }, () => process.exit(0)), 100);
  });
  });
  process.send({ type: "compare", comparison: { commit: plan.commit, servers: ["box"] } });
`;

let dir: string;
let topic: { branch: string; commit: string };
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "deployments-"));
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" }).trim();
  git("init", "--quiet");
  git("commit", "--quiet", "--allow-empty", "-m", "first");
  git("branch", "topic");
  topic = { branch: "topic", commit: git("rev-parse", "HEAD") };
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});
const deployments = (script = COMMAND) =>
  new Deployments([{ id: "shop", repo: dir, products: [{ id: "shop", name: "Shop" }] }, { id: "saflib", repo: tmpdir(), products: [] }], [process.execPath, "-e", script, "--"], dir);
/** Says yes to comparing, and waits for the plan. */
const compared = async (all: Deployments) => {
  await reaches(all, "waiting");
  all.confirm("shop", "compare", COMMIT);
  await vi.waitFor(() => expect(all.list()[0]!.plan).not.toBeNull(), 5000);
};
const reaches = (all: Deployments, status: string) => vi.waitFor(() => expect(all.list()[0]!.status).toBe(status), 5000);

describe("Deployments", () => {
  it("shows what would be deployed, and deploys that once told to", async () => {
    const all = deployments();
    expect(all.start("shop", topic).status).toBe("checking");
    await reaches(all, "waiting");
    expect(all.list()[0]).toMatchObject({ comparison: { commit: COMMIT, servers: ["box"] }, plan: null });
    // A yes to one thing isn't a yes to the other.
    expect(() => all.confirm("shop", "deploy", COMMIT)).toThrow("isn't waiting any more");
    expect(all.confirm("shop", "compare", COMMIT)).toMatchObject({ status: "checking", comparison: null });
    await reaches(all, "waiting");
    expect(() => all.confirm("shop", "compare", COMMIT)).toThrow("isn't waiting any more");
    expect(() => all.confirm("shop", "deploy", "another")).toThrow("isn't waiting any more");
    expect(all.confirm("shop", "deploy", COMMIT).status).toBe("deploying");
    expect(() => all.confirm("shop", "deploy", COMMIT)).toThrow("isn't waiting any more");
    await reaches(all, "deployed");
    expect(all.list()[0]).toMatchObject({ commit: COMMIT, same: ["old"], log: `--repo=@shop --branch=topic --commit=${topic.commit}\ndeploy\n` });

    // Another runner knows it too, and a try that comes to nothing doesn't change it.
    const next = deployments("process.exit(1)");
    await next.load();
    next.start("shop", null);
    await reaches(next, "failed");
    expect(next.list()[0]).toMatchObject({ branch: null, commit: COMMIT, same: ["old"], compared_at: expect.any(String) });
  });

  it("only deploys a branch as the developer was shown it", () => {
    const all = deployments();
    expect(() => all.start("shop", { ...topic, commit: "0123456789" })).toThrow("not 012345678 as you were shown");
    expect(all.list()).toEqual([]);
  });

  it("deploys one thing in a repository at a time, and only where there are products", async () => {
    const all = deployments();
    all.start("shop", null);
    expect(() => all.start("shop", topic)).toThrow("already being deployed");
    expect(() => all.start("saflib", null)).toThrow("with products to deploy");
    await all.close();
  });

  it("can be called off until it's deploying", async () => {
    const all = deployments();
    all.start("shop", null);
    await compared(all);
    all.cancel("shop");
    expect(() => all.confirm("shop", "deploy", COMMIT)).toThrow("isn't waiting any more");
    await reaches(all, "cancelled");
    expect(all.list()[0]!.log).toContain("cleaned up");
    expect(() => all.cancel("shop")).toThrow("isn't being deployed");
  });

  it("says one failed that did so after it was asked to stop", async () => {
    const all = deployments(`process.on("SIGTERM", () => process.exit(1)); console.log("ready"); setInterval(() => {}, 1000)`);
    all.start("shop", null);
    await vi.waitFor(() => expect(all.list()[0]!.log).toContain("ready"));
    all.cancel("shop");
    await reaches(all, "failed");
  });

  it("lets a change to production finish when the runner stops", async () => {
    const all = deployments();
    all.start("shop", null);
    await compared(all);
    all.confirm("shop", "deploy", COMMIT);
    await all.close();
    expect(all.list()[0]!.status).toBe("deployed");
  });
});

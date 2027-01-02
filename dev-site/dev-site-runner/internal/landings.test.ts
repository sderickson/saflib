import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Landings } from "./landings.ts";

let repo: string;
/** Where all the repository's branches are. */
let head: string;
beforeAll(() => {
  repo = mkdtempSync(path.join(tmpdir(), "landings-"));
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: repo, encoding: "utf8" }).trim();
  git("init", "--quiet");
  git("commit", "--quiet", "--allow-empty", "-m", "first");
  for (const branch of ["a", "b", "agent/shop-1"]) git("branch", branch);
  head = git("rev-parse", "HEAD");
});
afterAll(() => {
  rmSync(repo, { recursive: true, force: true });
});

const landings = (script: string, log?: (line: string) => void) =>
  new Landings([{ id: "shop", repo }], [process.execPath, "-e", script, "--"], log);

describe("Landings", () => {
  it("runs the command in the repository, keeping what it prints and how it went", async () => {
    const all = landings("console.log(process.argv.slice(1).join(' '))");
    all.start("shop", "agent/shop-1", head);
    await vi.waitFor(() => expect(all.list()[0]!.status).toBe("landed"));
    expect(all.list()[0]!.log).toBe(`--branch=agent/shop-1 --commit=${head} --repo=@shop\n`);
  });

  it("logs each line, and how it went", async () => {
    const lines: string[] = [];
    landings("console.log('Pushed\\n  waiting for CI')", (line) => lines.push(line)).start("shop", "a", head);
    await vi.waitFor(() => expect(lines).toEqual(["a: Pushed", "a: waiting for CI", "a: landed"]));
  });

  it("only lands what the developer was shown", () => {
    const all = landings("");
    expect(() => all.start("shop", "a", "0123456789abcdef")).toThrow(`a is at ${head.slice(0, 9)} now, not 012345678 as you were shown.`);
    expect(() => all.start("shop", "gone", head)).toThrow("There's no branch gone any more.");
    expect(all.list()).toEqual([]);
  });

  it("lands one branch of a repository at a time", async () => {
    const all = landings("console.error('CI failed'); setTimeout(() => process.exit(1), 100)");
    all.start("shop", "a", head);
    expect(() => all.start("shop", "b", head)).toThrow("a is being landed");
    expect(() => all.start("blog", "a", head)).toThrow("no repository");
    await vi.waitFor(() => expect(all.list()).toEqual([{ target: "shop", branch: "a", commit: head, status: "failed", step: null, log: "CI failed\n" }]));
    expect(all.start("shop", "a", head).status).toBe("running");
  });

  const step = { action: "push", repository: "acme/shop", branch: "a-squashed", base: "main", commit: "abc", commits: [], checks: [], pull_request: null } as const;
  const waits = `process.on("SIGTERM", () => process.exit(1)); process.on("message", (said) => { console.log(said); process.disconnect(); }); process.send({ type: "step", step: ${JSON.stringify(step)} });`;

  it("waits for a yes to the step the developer saw", async () => {
    const all = landings(waits);
    all.start("shop", "a", head);
    await vi.waitFor(() => expect(all.list()[0]).toMatchObject({ status: "running", step }));
    expect(() => all.confirm("shop", "a", { action: "push", commit: "older" })).toThrow("isn't waiting any more");
    expect(() => all.confirm("shop", "a", { action: "merge", commit: "abc" })).toThrow("isn't waiting any more");
    expect(all.list()[0]!.log).toBe("");
    expect(all.confirm("shop", "a", step).step).toBeNull();
    expect(() => all.confirm("shop", "a", step)).toThrow("isn't waiting any more");
    await vi.waitFor(() => expect(all.list()[0]).toMatchObject({ status: "landed", log: "deploy\n" }));
  });

  it("can be cancelled while it waits", async () => {
    const all = landings(waits);
    all.start("shop", "a", head);
    await vi.waitFor(() => expect(all.list()[0]!.step).not.toBeNull());
    all.cancel("shop", "a");
    expect(() => all.confirm("shop", "a", step)).toThrow("isn't waiting any more");
    await vi.waitFor(() => expect(all.list()[0]).toMatchObject({ status: "cancelled", step: null }));
  });

  it("cancels one, which cleans up first", async () => {
    const lines: string[] = [];
    const all = landings("process.on('SIGTERM', () => { console.log('cleaned up'); process.exit(1); }); console.log('waiting'); setInterval(() => {}, 1000)", (line) => lines.push(line));
    all.start("shop", "a", head);
    expect(() => all.cancel("shop", "b")).toThrow("isn't being landed");
    await vi.waitFor(() => expect(lines).toContain("a: waiting"));
    expect(all.cancel("shop", "a").status).toBe("running");
    await vi.waitFor(() => expect(all.list()[0]!.status).toBe("cancelled"));
    expect(lines).toEqual(["a: waiting", "a: cancelling", "a: cleaned up", "a: landing cancelled"]);
    expect(() => all.cancel("shop", "a")).toThrow("isn't being landed");
  });

  it("says one has landed that was too far along to cancel, and waits for it when closing", async () => {
    const all = landings("process.on('SIGTERM', () => setTimeout(() => process.exit(0), 100)); console.log('merging'); setInterval(() => {}, 1000)");
    all.start("shop", "a", head);
    await vi.waitFor(() => expect(all.list()[0]!.log).toContain("merging"));
    await all.close();
    expect(all.list()[0]!.status).toBe("landed");
  });
});

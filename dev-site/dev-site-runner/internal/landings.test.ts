import { tmpdir } from "node:os";
import { describe, expect, it, vi } from "vitest";
import { Landings } from "./landings.ts";

const landings = (script: string) => new Landings([{ id: "shop", repo: tmpdir() }], [process.execPath, "-e", script, "--"]);

describe("Landings", () => {
  it("runs the command in the repository, keeping what it prints and how it went", async () => {
    const all = landings("console.log(process.argv.slice(1).join(' '))");
    all.start("shop", "agent/shop-1");
    await vi.waitFor(() => expect(all.list()[0]!.status).toBe("landed"));
    expect(all.list()[0]!.log).toBe("--branch=agent/shop-1 --repo=@shop\n");
  });

  it("lands one branch of a repository at a time", async () => {
    const all = landings("console.error('CI failed'); setTimeout(() => process.exit(1), 100)");
    all.start("shop", "a");
    expect(() => all.start("shop", "b")).toThrow("a is being landed");
    expect(() => all.start("blog", "a")).toThrow("no repository");
    await vi.waitFor(() => expect(all.list()).toEqual([{ target: "shop", branch: "a", status: "failed", log: "CI failed\n" }]));
    expect(all.start("shop", "a").status).toBe("running");
  });
});

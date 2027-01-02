import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectionArgs, hasOpenConnections, openConnections } from "./connection.ts";

let dir: string;
const asked = () => (existsSync(path.join(dir, "asked")) ? readFileSync(path.join(dir, "asked"), "utf8").trim().split("\n") : []);

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "ssh-"));
  // Stands in for ssh: notes the server, makes the socket's file, and runs `cat` until its input ends.
  writeFileSync(
    path.join(dir, "ssh"),
    `#!/bin/bash\nfor a in "$@"; do case "$a" in ControlPath=*) socket="\${a#ControlPath=}";; esac; done\nhost="\${@: -2:1}"\n[ "$host" = refused ] && exit 255\necho "$host" >> ${dir}/asked\ntouch "$socket"\ncat\nrm -f "$socket"\necho "$host ended" >> ${dir}/asked\n`,
  );
  chmodSync(path.join(dir, "ssh"), 0o755);
  vi.stubEnv("PATH", `${dir}:${process.env.PATH}`);
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

describe("openConnections", () => {
  it("connects once to each server, and is used until it's closed", async () => {
    expect(connectionArgs("one")).toEqual([]);
    const close = await openConnections(["one", "two", "one"]);
    expect(asked()).toEqual(["one", "two"]);
    expect(connectionArgs("one")).toEqual(["-o", "ControlMaster=no", "-o", expect.stringMatching(/^ControlPath=\/tmp\/saf-ssh-/)]);
    expect(connectionArgs("one")).not.toEqual(connectionArgs("two"));
    expect(connectionArgs("three")).toEqual([]);
    await close();
    expect(asked().slice(2).sort()).toEqual(["one ended", "two ended"]);
    expect(hasOpenConnections()).toBe(false);
  });

  it("leaves none open when one can't be made", async () => {
    await expect(openConnections(["one", "refused"])).rejects.toThrow("Couldn't connect to refused");
    expect(asked()).toEqual(["one", "one ended"]);
    expect(hasOpenConnections()).toBe(false);
  });

  it("ends them when the process is killed", async () => {
    const script = `const { openConnections } = await import(${JSON.stringify(path.join(import.meta.dirname, "connection.ts"))}); await openConnections(["one"], { ownGroup: true }); process.stdout.write(process.env.SAF_SSH_SHARED, () => process.kill(process.pid, "SIGKILL"));`;
    const child = spawn(process.execPath, ["--experimental-strip-types", "--input-type=module", "-e", script], { stdio: ["ignore", "pipe", "ignore"] });
    let left = "";
    child.stdout.on("data", (chunk) => (left += chunk));
    await new Promise((resolve) => child.once("close", resolve));
    await vi.waitFor(() => expect(asked()).toEqual(["one", "one ended"]), 5000);
    rmSync(left, { recursive: true });
  });
});

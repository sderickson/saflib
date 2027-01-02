import { spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";

/** Where the open connections' sockets are, for this process and those it starts. */
const SHARED = "SAF_SSH_SHARED";

const socketOf = (dir: string, host: string) => path.join(dir, createHash("sha256").update(host).digest("hex").slice(0, 12));

/** What makes `ssh` and `sftp` use the connection that {@link openConnections} has to a server. Nothing when there's none: they make their own. */
export function connectionArgs(host: string): string[] {
  const dir = process.env[SHARED];
  if (!dir || !existsSync(socketOf(dir, host))) return [];
  return ["-o", "ControlMaster=no", "-o", `ControlPath=${socketOf(dir, host)}`];
}

/** Whether {@link openConnections} is in effect, here or in the process that started this one. */
export const hasOpenConnections = (): boolean => Boolean(process.env[SHARED]);

/**
 * Connects to each server once, for every `ssh` and `sftp` until the returned
 * function is called. A key whose agent asks for each use, as 1Password can,
 * is then asked for once per server, now rather than when a step first needs
 * it. The connections end with this process too, however it ends.
 *
 * `ownGroup`: a Ctrl-C in the terminal doesn't end them, for when what uses
 * them goes on after one.
 */
export async function openConnections(hosts: string[], { ownGroup = false } = {}): Promise<() => Promise<void>> {
  // Not the usual temporary folder: on a Mac its path is too long for a socket's.
  const dir = mkdtempSync("/tmp/saf-ssh-");
  const open: ChildProcess[] = [];
  const close = async () => {
    delete process.env[SHARED];
    await Promise.all(open.map(end));
    rmSync(dir, { recursive: true, force: true });
  };
  try {
    for (const host of new Set(hosts)) open.push(await connect(host, socketOf(dir, host), ownGroup));
  } catch (error) {
    await close();
    throw error;
  }
  process.env[SHARED] = dir;
  return close;
}

/** Runs `cat` on the server: it answers once connected, and ends when this process does and its input with it. */
function connect(host: string, socket: string, ownGroup: boolean): Promise<ChildProcess> {
  const child = spawn("ssh", ["-o", "ControlMaster=yes", "-o", `ControlPath=${socket}`, "-o", "ControlPersist=no", "-o", "ServerAliveInterval=15", host, "cat"], {
    stdio: ["pipe", "pipe", "inherit"],
    detached: ownGroup,
  });
  return new Promise((resolve, reject) => {
    const failed = (why: string) => reject(new Error(`Couldn't connect to ${host}: ${why}. If you were asked to approve your SSH key, that may have timed out; try again.`));
    child.on("error", (error) => failed(error.message));
    child.on("close", (code) => failed(`ssh ended with ${code}`));
    let said = "";
    child.stdout!.setEncoding("utf8").on("data", (chunk: string) => {
      said += chunk;
      if (said.includes("connected")) resolve(child);
    });
    // Writing to one that has already ended; its "close" says so.
    child.stdin!.on("error", () => {});
    child.stdin!.write("connected\n");
  });
}

const END_MS = 5000;

function end(child: ChildProcess): Promise<void> {
  return new Promise((resolve) => {
    if (child.exitCode !== null || child.signalCode) return resolve();
    const timer = setTimeout(() => child.kill(), END_MS);
    child.once("close", () => {
      clearTimeout(timer);
      resolve();
    });
    child.stdin!.end();
  });
}

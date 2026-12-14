import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { findProductRoot, readRepoCommits } from "@saflib/docker/git-hashes";

/**
 * What a deploy shipped, written into the uploaded remote-assets as
 * `release/release.json` and mounted into services at `/etc/saf/release/`.
 * Services record it on boot (the ops API's deploys), so a deploy that only
 * changes config (Kratos, Caddy) or another image still shows up.
 */
export interface ReleaseStamp {
  released_at: string;
  /** HEAD commits of the deploying checkout (`-dirty` when uncommitted). */
  commits: { root: string; saflib: string };
  /** sha256 over remote-assets' file paths and contents. */
  assets_hash: string;
  /**
   * Support tickets the product's recent commits name, with each commit's
   * time (see {@link parseTicketRefs}); services mark them deployed on boot.
   */
  tickets: { id: string; committed_at: string }[];
}

/** How many of the product's latest commits a release looks through for tickets. */
const TICKET_COMMIT_WINDOW = 200;

const TICKET_LINE = /^Support[- ]ticket:?\s+([A-Za-z0-9_-]{6,32})\.?\s*$/gim;

/**
 * Ticket references in `git log --format=%cI%x00%B%x1e` output: a line
 * `Support-Ticket: <id>` (or `Support ticket <id>.`) in a commit message.
 */
export function parseTicketRefs(log: string): { id: string; committed_at: string }[] {
  const refs: { id: string; committed_at: string }[] = [];
  for (const record of log.split("\x1e")) {
    const [date, body] = record.replace(/^\s+/, "").split("\0");
    if (!date || !body) continue;
    for (const match of body.matchAll(TICKET_LINE)) {
      refs.push({ id: match[1]!, committed_at: new Date(date.trim()).toISOString() });
    }
  }
  return refs;
}

/** Ticket references in the product checkout's latest commits; empty without git. */
export function readTicketRefs(cwd: string): { id: string; committed_at: string }[] {
  try {
    const log = execFileSync(
      "git",
      ["log", `-n${TICKET_COMMIT_WINDOW}`, "--format=%cI%x00%B%x1e"],
      { cwd: findProductRoot(cwd), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    );
    return parseTicketRefs(log);
  } catch {
    return [];
  }
}

export const RELEASE_DIR = "release";
export const RELEASE_FILE = "release.json";

function listFiles(dir: string, prefix = ""): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const rel = prefix ? `${prefix}/${name}` : name;
      const full = path.join(dir, name);
      return statSync(full).isDirectory() ? listFiles(full, rel) : [rel];
    });
}

/** Content hash of a directory tree, stable across machines. */
export function hashDirectory(dir: string): string {
  const hash = createHash("sha256");
  for (const rel of listFiles(dir)) {
    if (rel === `${RELEASE_DIR}/${RELEASE_FILE}`) continue;
    hash.update(rel).update("\0").update(readFileSync(path.join(dir, rel))).update("\0");
  }
  return hash.digest("hex");
}

export function makeReleaseStamp(
  assetsDir: string,
  options: {
    now?: Date;
    commits?: ReleaseStamp["commits"];
    tickets?: ReleaseStamp["tickets"];
  } = {},
): ReleaseStamp {
  return {
    released_at: (options.now ?? new Date()).toISOString(),
    commits: options.commits ?? readRepoCommits(assetsDir),
    assets_hash: hashDirectory(assetsDir),
    tickets: options.tickets ?? readTicketRefs(assetsDir),
  };
}

/** Write `<outDir>/release/release.json`; returns its path. */
export function writeReleaseStamp(outDir: string, stamp: ReleaseStamp): string {
  const dir = path.join(outDir, RELEASE_DIR);
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, RELEASE_FILE);
  writeFileSync(file, JSON.stringify(stamp, null, 2) + "\n", "utf8");
  return file;
}

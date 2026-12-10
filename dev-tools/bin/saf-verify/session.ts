/**
 * What `saf-verify --hook` remembers per Claude Code session, so the Stop
 * hook only checks what changed during the turn: each repo's fingerprint and
 * a snapshot commit as of the session's last stop. A turn that changed
 * nothing (a read-only session, or a failure already reported) costs nothing,
 * and tests and docs are scoped to the turn's changes rather than everything
 * since the last pass.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { snapshotWorkingTree } from "@saflib/git/working-tree/changes";
import { gitDir } from "@saflib/git/working-tree/submodules";
import { must } from "./must.ts";

/** The Stop hook's input (Claude Code passes it on stdin). */
export interface HookInput {
  stop_hook_active?: boolean;
  session_id?: string;
  transcript_path?: string;
}

/** One repo's state at the session's last stop. */
export interface SessionRepoState {
  fingerprint: string;
  snapshot: string;
}

/** Tools that write files directly (Bash edits show up in the fingerprint). */
const EDIT_TOOLS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

interface TranscriptEntry {
  type?: string;
  message?: { content?: unknown };
}

/** Whether a transcript entry is the person's message (not a tool result). */
function isUserPrompt(entry: TranscriptEntry): boolean {
  if (entry.type !== "user") return false;
  const content = entry.message?.content;
  if (typeof content === "string") return true;
  return Array.isArray(content) && content.some((c: { type?: string }) => c?.type === "text");
}

/**
 * Whether the turn (everything since the person's last message) called a
 * file-writing tool. Pure over the transcript's JSONL text, for tests.
 */
export function turnUsedEditTools(transcript: string): boolean {
  const entries = transcript
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l) as TranscriptEntry;
      } catch {
        return {} as TranscriptEntry;
      }
    });
  let start = 0;
  entries.forEach((e, i) => {
    if (isUserPrompt(e)) start = i;
  });
  return entries.slice(start).some(
    (e) =>
      e.type === "assistant" &&
      Array.isArray(e.message?.content) &&
      e.message.content.some((c: { type?: string; name?: string }) => c?.type === "tool_use" && EDIT_TOOLS.has(c.name ?? "")),
  );
}

/** The turn's edit-tool use, from the transcript file; true when it can't be read (check rather than skip). */
export function turnEdited(transcriptPath: string | undefined): boolean {
  if (!transcriptPath || !existsSync(transcriptPath)) return true;
  try {
    return turnUsedEditTools(readFileSync(transcriptPath, "utf8"));
  } catch {
    return true;
  }
}

function statePath(top: string, sessionId: string): string {
  return path.join(must(gitDir(top)), "saf-verify", "sessions", `${sessionId.replace(/[^\w-]/g, "_")}.json`);
}

/** Each repo's state at the session's last stop, keyed by repo root; null on the session's first stop. */
export function readSessionState(top: string, sessionId: string): Record<string, SessionRepoState> | null {
  const p = statePath(top, sessionId);
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, "utf8")) as Record<string, SessionRepoState>;
  } catch {
    return null;
  }
}

/** Records each repo's current state as the session's last stop. */
export function writeSessionState(top: string, sessionId: string, repos: Array<{ root: string; fingerprint: string }>): void {
  const state: Record<string, SessionRepoState> = {};
  for (const r of repos) state[r.root] = { fingerprint: r.fingerprint, snapshot: must(snapshotWorkingTree(r.root)) };
  const p = statePath(top, sessionId);
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(state, null, 2) + "\n");
}

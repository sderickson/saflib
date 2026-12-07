/**
 * `saf-verify` writes each result on the commit it checked as a git note
 * (`refs/notes/saf-verify`, JSON). The review shows a bundle's: whether its
 * last commit passed.
 */
import { execFileSync } from "node:child_process";

/** One recorded result (see saf-verify's `VerifyNote`). */
export interface VerifyResult {
  result: "pass" | "fail";
  tier: "fast" | "full";
  at: string;
  failed: string[];
}

/** The saf-verify result recorded on `commit`, or null. */
export function verifyNote(repoRoot: string, commit: string): VerifyResult | null {
  try {
    const out = execFileSync("git", ["notes", "--ref=saf-verify", "show", commit], { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return parseVerifyNote(out);
  } catch {
    return null;
  }
}

/** Parses a note's JSON, or null when it isn't a verify result. */
export function parseVerifyNote(text: string): VerifyResult | null {
  try {
    const n = JSON.parse(text) as Partial<VerifyResult>;
    if ((n.result !== "pass" && n.result !== "fail") || (n.tier !== "fast" && n.tier !== "full") || typeof n.at !== "string") return null;
    return { result: n.result, tier: n.tier, at: n.at, failed: Array.isArray(n.failed) ? n.failed.filter((f) => typeof f === "string") : [] };
  } catch {
    return null;
  }
}

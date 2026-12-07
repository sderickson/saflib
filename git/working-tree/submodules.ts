import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";

/** Paths (repo-relative) of the submodules `.gitmodules` lists that are checked out. */
export function listSubmodules(repoRoot: string): string[] {
  if (!existsSync(join(repoRoot, ".gitmodules"))) return [];
  const { result } = execGit(repoRoot, ["config", "--file", ".gitmodules", "--get-regexp", "path"]);
  return (result ?? "")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split(/\s+/)[1]!)
    .filter((p) => existsSync(join(repoRoot, p, ".git")));
}

/** The working tree of the repo `repoRoot` is a submodule of, or null when it isn't one. */
export function superprojectRoot(repoRoot: string): ReturnsError<string | null, GitCommandError> {
  const { result, error } = execGit(repoRoot, ["rev-parse", "--show-superproject-working-tree"]);
  if (error) return { error };
  return { result: result.trim() || null };
}

/** The repo's git dir, absolute (`.git`, or a submodule's or worktree's own under the superproject's). */
export function gitDir(repoRoot: string): ReturnsError<string, GitCommandError> {
  const { result, error } = execGit(repoRoot, ["rev-parse", "--git-dir"]);
  if (error) return { error };
  return { result: resolve(repoRoot, result.trim()) };
}

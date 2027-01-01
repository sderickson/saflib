import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { bundleFiles } from "./bundle-files.ts";

const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };

describe("bundleFiles", () => {
  it("lists what the bundle's commits touched, with lines summed and the package each is in", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "bundle-files-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
    const write = (p: string, content: string) => {
      mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
      writeFileSync(path.join(dir, p), content);
    };
    git("init", "--quiet", "-b", "main");
    write("pkg/a.ts", "a\n");
    write("gone.txt", "x\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "base");
    const base = git("rev-parse", "HEAD");
    write("pkg/a.ts", "a\nb\n");
    write("pkg/new.ts", "n\n");
    rmSync(path.join(dir, "gone.txt"));
    git("add", "-A");
    git("commit", "--quiet", "-m", "one");
    const one = git("rev-parse", "HEAD");
    write("pkg/a.ts", "a\nb\nc\n");
    write("other.yaml", "o\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "two (another bundle's yaml too)");
    const two = git("rev-parse", "HEAD");

    const files = bundleFiles(dir, [one, two], base, two, [{ package_name: "@x/pkg", directory: "pkg" }]);
    expect(files.map((f) => [f.path, f.status, f.added_lines, f.removed_lines, f.package_name])).toEqual([
      ["pkg/a.ts", "modified", 2, 0, "@x/pkg"],
      ["pkg/new.ts", "added", 1, 0, "@x/pkg"],
      ["gone.txt", "removed", 0, 1, null],
      ["other.yaml", "added", 1, 0, null],
    ]);
    expect(files[0]!.head_blob).toBe(git("rev-parse", `${two}:pkg/a.ts`));
    expect(files[2]!.head_blob).toBeNull();
  });

  it("leaves out a file the branch changed and later changed back", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "bundle-files-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
    git("init", "--quiet", "-b", "main");
    writeFileSync(path.join(dir, "package.json"), "{}\n");
    writeFileSync(path.join(dir, "a.ts"), "a\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "base");
    const base = git("rev-parse", "HEAD");
    writeFileSync(path.join(dir, "package.json"), "{ \"x\": 1 }\n");
    git("commit", "--quiet", "-am", "another bundle adds a line");
    writeFileSync(path.join(dir, "package.json"), "{}\n");
    writeFileSync(path.join(dir, "a.ts"), "a\nb\n");
    git("commit", "--quiet", "-am", "this bundle takes it out again");
    const head = git("rev-parse", "HEAD");

    expect(bundleFiles(dir, [head], base, head, []).map((f) => f.path)).toEqual(["a.ts"]);
  });

  it("lists a file one bundle added and another moved where it is now, only for the first", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "bundle-files-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
    git("init", "--quiet", "-b", "main");
    git("commit", "--quiet", "--allow-empty", "-m", "base");
    const base = git("rev-parse", "HEAD");
    writeFileSync(path.join(dir, "old.ts"), "a\nb\nc\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "one bundle adds it");
    const added = git("rev-parse", "HEAD");
    git("mv", "old.ts", "new.ts");
    writeFileSync(path.join(dir, "other.ts"), "o\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "another moves it");
    const moved = git("rev-parse", "HEAD");

    const listed = (commit: string) => bundleFiles(dir, [commit], base, moved, []).map((f) => [f.path, f.status, f.added_lines]);
    expect(listed(added)).toEqual([["new.ts", "added", 3]]);
    expect(listed(moved)).toEqual([["other.ts", "added", 1]]);
  });

  it("leaves out what a merge from main brought in", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "bundle-files-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
    const write = (p: string, content: string) => {
      mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
      writeFileSync(path.join(dir, p), content);
    };
    git("init", "--quiet", "-b", "main");
    write("pkg/a.ts", "a\n");
    write("pkg/main.ts", "m\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "base");
    git("checkout", "--quiet", "-b", "feature");
    write("pkg/a.ts", "a\nb\n");
    git("commit", "--quiet", "-am", "feature work");
    const work = git("rev-parse", "HEAD");
    git("checkout", "--quiet", "main");
    write("pkg/main.ts", "m\nn\n");
    git("commit", "--quiet", "-am", "main moves on");
    git("checkout", "--quiet", "feature");
    git("merge", "--quiet", "--no-edit", "main");
    const merge = git("rev-parse", "HEAD");
    const base = git("merge-base", "main", merge);

    const files = bundleFiles(dir, [work, merge], base, merge, [{ package_name: "@x/pkg", directory: "pkg" }]);
    expect(files.map((f) => [f.path, f.added_lines, f.removed_lines])).toEqual([["pkg/a.ts", 1, 0]]);
  });

  it("gives a test file its whole spec: each test at head, added or not, then those removed", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "bundle-files-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
    git("init", "--quiet", "-b", "main");
    writeFileSync(path.join(dir, "a.test.ts"), 'describe("a", () => {\n  it("keeps", () => {});\n  it("goes", () => {});\n});\n');
    git("add", "-A");
    git("commit", "--quiet", "-m", "base");
    const base = git("rev-parse", "HEAD");
    writeFileSync(path.join(dir, "a.test.ts"), 'describe("a", () => {\n  it("keeps", () => {});\n  describe("b", () => {\n    it("comes", () => {});\n  });\n});\n');
    git("add", "-A");
    git("commit", "--quiet", "-m", "one");
    const one = git("rev-parse", "HEAD");

    const [file] = bundleFiles(dir, [one], base, one, []);
    expect(file!.tests).toEqual([
      { name: "a > keeps", change: "unchanged", line: 2 },
      { name: "a > b > comes", change: "added", line: 4 },
      { name: "a > goes", change: "removed", line: 3 },
    ]);
  });
});

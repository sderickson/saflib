import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parse } from "yaml";

const git = (cwd: string, args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 }).trim();
const lines = (text: string) => text.split("\0").filter(Boolean);

/** Where the submodules are in a commit, and at which commits of their own. */
export function submodulesAt(root: string, commit: string): { sub: string; at: string }[] {
  return lines(git(root, ["ls-tree", "-r", "-z", commit]))
    .filter((line) => line.startsWith("160000 "))
    .map((line) => ({ sub: line.split("\t")[1]!, at: line.split(/\s/)[2]! }));
}

/**
 * Checks a commit out somewhere of its own while `use` runs, with its
 * submodules and the git-ignored files that deploys need, so nothing that's
 * uncommitted where the developer works gets in.
 */
export async function withDeployCheckout<T>(root: string, commit: string, use: (checkout: string) => Promise<T>): Promise<T> {
  // As git records it, to be found again once it has gone.
  const scratch = realpathSync(mkdtempSync(path.join(tmpdir(), "saf-deploy-")));
  const checkout = path.join(scratch, path.basename(root));
  const added: { repo: string; at: string }[] = [];
  const add = (repo: string, at: string, commit: string) => {
    git(repo, ["-c", "core.hooksPath=/dev/null", "worktree", "add", "--quiet", "--detach", at, commit]);
    added.push({ repo, at });
  };
  try {
    add(root, checkout, commit);
    for (const { sub, at } of submodulesAt(root, commit)) {
      const own = path.join(root, sub);
      // One the developer doesn't have either isn't needed.
      if (!existsSync(path.join(own, ".git"))) continue;
      if (spawnSync("git", ["cat-file", "-e", `${at}^{commit}`], { cwd: own }).status !== 0) git(own, ["fetch", "--quiet", "origin"]);
      add(own, path.join(checkout, sub), at);
    }
    bringSecrets(root, checkout);
    return await use(checkout);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
    for (const { repo, at } of added) spawnSync("git", ["worktree", "remove", "--force", at], { cwd: repo, stdio: "ignore" });
  }
}

/** The deploy packages in a checkout: the platform first, as the others join it. */
export function deployDirs(checkout: string): string[] {
  return lines(git(checkout, ["ls-files", "-z", "--", "env.remote", "*/env.remote"]))
    .map((file) => path.dirname(file))
    .filter((dir) => existsSync(path.join(checkout, dir, "remote-assets/docker-compose.prod.yaml")))
    .sort((a, b) => Number(b === "deploy") - Number(a === "deploy") || a.localeCompare(b));
}

/** Copies what git ignores in each deploy's `remote-assets/`, and the files that hold its builds' secrets. */
function bringSecrets(root: string, checkout: string): void {
  const dirs = deployDirs(checkout);
  if (!dirs.length) return;
  const ignored = lines(git(root, ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--", ...dirs.map((dir) => `${dir}/remote-assets`)]));
  // `release/` is what prod-local leaves, and `sync` makes its own.
  const assets = ignored.filter((file) => path.basename(file) !== ".DS_Store" && !file.includes("/remote-assets/release/"));
  const builds = lines(git(checkout, ["ls-files", "-z", "--", ...dirs.map((dir) => `:(glob)${dir}/builds/*/build.json`)]));
  const buildSecrets = builds.flatMap((file) => {
    const { secrets = {} } = JSON.parse(readFileSync(path.join(checkout, file), "utf8")) as { secrets?: Record<string, string | { envFile?: string }> };
    return Object.values(secrets).flatMap((source) => (typeof source === "object" && source.envFile ? [source.envFile] : []));
  });
  for (const file of [...assets, ...buildSecrets]) {
    const [from, to] = [path.resolve(root, file), path.resolve(checkout, file)];
    if (!to.startsWith(`${checkout}${path.sep}`)) throw new Error(`${file} isn't in the repository.`);
    if (!existsSync(from) || existsSync(to)) continue;
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

/** What a deploy's compose files read from `remote-assets/` that isn't there: a secrets file that was never made, usually. */
export function missingAssets(deployDir: string): string[] {
  const assets = path.join(deployDir, "remote-assets");
  const wanted = ["docker-compose.prod.yaml", "docker-compose.blue-green.yaml"].flatMap((name) => {
    const file = path.join(assets, name);
    if (!existsSync(file)) return [];
    const { services } = parse(readFileSync(file, "utf8"), { merge: true, logLevel: "error" }) as { services?: Record<string, { env_file?: unknown; volumes?: unknown } | null> };
    return Object.values(services ?? {}).flatMap((service) => [...envFiles(service?.env_file), ...mountedFiles(service?.volumes)]);
  });
  return [...new Set(wanted.map((file) => path.normalize(file)))]
    .filter((file) => !file.includes("$") && !file.startsWith("..") && !path.isAbsolute(file) && file.split("/")[0] !== "release")
    .filter((file) => !existsSync(path.join(assets, file)));
}

function envFiles(value: unknown): string[] {
  return [value ?? []].flat().flatMap((entry: unknown) => {
    if (typeof entry === "string") return [entry];
    const { path: file, required = true } = entry as { path?: string; required?: boolean };
    return file && required ? [file] : [];
  });
}

function mountedFiles(value: unknown): string[] {
  return [value ?? []].flat().flatMap((entry: unknown) => {
    const source = typeof entry === "string" ? entry.split(":")[0]! : ((entry as { source?: string }).source ?? "");
    return source.startsWith("./") ? [source] : [];
  });
}

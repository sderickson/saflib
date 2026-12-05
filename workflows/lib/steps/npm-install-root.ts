import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const INSTALL = new Set(["install", "i", "add", "uninstall", "remove", "rm"]);

function hasWorkspaces(dir: string): boolean {
  const file = path.join(dir, "package.json");
  if (!existsSync(file)) return false;
  try {
    return Array.isArray((JSON.parse(readFileSync(file, "utf8")) as { workspaces?: unknown }).workspaces);
  } catch {
    return false;
  }
}

/**
 * Where and how to run an `npm install` (or uninstall) a step asked for in
 * `cwd`. npm installs into the nearest workspace root, which for saflib as
 * a product's submodule is saflib itself: a second, complete
 * `saflib/node_modules` whose duplicate types break the product's
 * typecheck. So it runs from the outermost workspace root instead, scoped
 * to the package with `--workspace` when it names packages. Anything else
 * (and a cwd with no enclosing root) runs as given.
 */
export function npmInstallInvocation(command: string, args: string[], cwd: string): { cwd: string; args: string[] } {
  if (command !== "npm" || !INSTALL.has(args[0] ?? "")) return { cwd, args };
  let root: string | null = null;
  for (let dir = path.resolve(cwd); ; dir = path.dirname(dir)) {
    if (hasWorkspaces(dir)) root = dir;
    if (path.dirname(dir) === dir) break;
  }
  if (!root || root === path.resolve(cwd)) return { cwd, args };
  const named = args.slice(1).some((a) => !a.startsWith("-"));
  const scoped = args.some((a) => a === "-w" || a.startsWith("--workspace"));
  const isPackage = existsSync(path.join(cwd, "package.json"));
  if (named && !scoped && isPackage) {
    return { cwd: root, args: [...args, "--workspace", path.relative(root, path.resolve(cwd))] };
  }
  return { cwd: root, args };
}

/**
 * Which files' tests a change affects. Vitest's `--changed` runs every test
 * when any `package.json` changed, which in a monorepo is most branches (a
 * package gains a dependency), so `saf-verify` works out the files itself
 * and passes them to `vitest related`.
 */
import path from "node:path";

/** Source files, whose importers' tests a package's change can affect. */
const SOURCE = /(?<!\.d)\.(ts|tsx|mts|cts|vue|js|mjs|cjs)$/;
const NOT_SOURCE_DIR = /(^|\/)(dist|docs|node_modules)\//;

const isManifest = (file: string) => path.posix.basename(file) === "package.json";
/** Changes to these can affect any test. */
const isShared = (file: string) =>
  file === "package.json" || /^(vitest|vite)\.config\.[^/]+$/.test(path.posix.basename(file));

/**
 * The files to pass to `vitest related`, or null to run every test. A
 * package whose `package.json` changed counts as wholly changed, so its own
 * tests run and those of whatever imports it. Everything runs when the root
 * `package.json`, a Vitest or Vite config or an installed (not workspace)
 * dependency changed.
 */
export function affectedSources(input: {
  /** Changed files, relative to the repo root. */
  changed: string[];
  /** Every tracked file. */
  tracked: string[];
  /** Whether the lockfile's installed packages changed (see {@link installedChanged}). */
  installedChanged: boolean;
}): string[] | null {
  if (input.installedChanged || input.changed.some(isShared)) return null;
  const files = new Set(input.changed.filter((f) => !isManifest(f)));
  const packageDirs = new Set(input.tracked.filter(isManifest).map((f) => path.posix.dirname(f)));
  const changedDirs = new Set(input.changed.filter(isManifest).map((f) => path.posix.dirname(f)));
  if (changedDirs.size) {
    for (const file of input.tracked) {
      // Passing a Vitest config, even an unchanged one, makes Vitest run everything.
      if (!SOURCE.test(file) || NOT_SOURCE_DIR.test(file) || isShared(file)) continue;
      // The nearest package above the file owns it.
      let dir = path.posix.dirname(file);
      while (dir !== "." && !packageDirs.has(dir)) dir = path.posix.dirname(dir);
      if (changedDirs.has(dir)) files.add(file);
    }
  }
  return [...files];
}

/**
 * Whether two versions of a `package-lock.json` install different packages.
 * Workspace packages' own entries (their dependency lists) and links don't
 * count: their `package.json` says what changed.
 */
export function installedChanged(before: string | null, after: string | null): boolean {
  if (before === after) return false;
  const installed = (text: string | null) => {
    const { packages = {} } = JSON.parse(text ?? "{}") as { packages?: Record<string, { link?: boolean }> };
    return JSON.stringify(
      Object.entries(packages)
        .filter(([name, entry]) => /(^|\/)node_modules\//.test(name) && !entry.link)
        .sort(([a], [b]) => (a < b ? -1 : 1)),
    );
  };
  try {
    return installed(before) !== installed(after);
  } catch {
    return true;
  }
}

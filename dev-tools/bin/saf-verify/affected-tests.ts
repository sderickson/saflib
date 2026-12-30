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
/** What a package's tests run with. Vitest runs every test when it's passed one of these. */
const isSetup = (file: string) => isManifest(file) || /^(vitest|vite)\.config\.[^/]+$/.test(path.posix.basename(file));

/**
 * The files to pass to `vitest related`. A package whose `package.json` or
 * Vitest or Vite config changed counts as wholly changed, so its own tests
 * run and those of whatever imports it. The root's count only for files no
 * other package owns, and the lockfile for none: running every test for them
 * is left to `--full`, which land runs.
 */
export function affectedSources(input: {
  /** Changed files, relative to the repo root. */
  changed: string[];
  /** Every tracked file. */
  tracked: string[];
}): string[] {
  const files = new Set(input.changed.filter((f) => !isSetup(f) && path.posix.basename(f) !== "package-lock.json"));
  const packageDirs = new Set(input.tracked.filter(isManifest).map((f) => path.posix.dirname(f)));
  /** The nearest package above a file owns it. */
  const owner = (file: string) => {
    let dir = path.posix.dirname(file);
    while (dir !== "." && !packageDirs.has(dir)) dir = path.posix.dirname(dir);
    return dir;
  };
  const changedDirs = new Set(input.changed.filter(isSetup).map(owner));
  if (changedDirs.size) {
    for (const file of input.tracked) {
      if (!SOURCE.test(file) || NOT_SOURCE_DIR.test(file) || isSetup(file)) continue;
      if (changedDirs.has(owner(file))) files.add(file);
    }
  }
  return [...files];
}

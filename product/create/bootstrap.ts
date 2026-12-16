import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  DEFAULT_DEPLOY_DIR,
  DEFAULT_SAFLIB_REF,
  DEFAULT_SAFLIB_REPO,
  PRODUCT_NAME_PATTERN,
} from "./constants.ts";
import { materializeMonorepoScaffold } from "./scaffold.ts";

export interface PackageJsonShape {
  name?: string;
  workspaces?: string[];
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
  overrides?: Record<string, string>;
  [key: string]: unknown;
}

export interface BootstrapOptions {
  cwd: string;
  productName: string;
  domain: string;
  organizationName: string;
  saflibRef?: string;
  saflibPath?: string;
  force?: boolean;
  log?: (message: string) => void;
  runCommand?: (command: string, options: { cwd: string }) => void;
}

function defaultLog(message: string): void {
  console.log(message);
}

/** Runs the new-engine product/init (mechanical steps only). */
export function productInitCommand(productName: string, domain: string): string {
  return [
    "npm exec saf-workflow -- run-scripts product/init",
    `--name=${shellQuote(productName)}`,
    `--domain=${shellQuote(domain)}`,
  ].join(" ");
}

export function shellQuote(value: string): string {
  return `"${value.replace(/"/g, '\\"')}"`;
}

export function assertInsideGitRepository(cwd: string): void {
  try {
    execSync("git rev-parse --is-inside-work-tree", {
      cwd,
      stdio: "pipe",
    });
  } catch {
    throw new Error(
      "This directory is not a git repository. Run `git init` first, then retry saf-create.",
    );
  }
}

export function ensureInitialCommit(cwd: string): void {
  try {
    execSync("git rev-parse HEAD", { cwd, stdio: "pipe" });
    return;
  } catch {
    execSync('git commit --allow-empty -m "chore: initialize repository"', {
      cwd,
      stdio: "inherit",
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: "saf-create",
        GIT_AUTHOR_EMAIL: "saf-create@localhost",
        GIT_COMMITTER_NAME: "saf-create",
        GIT_COMMITTER_EMAIL: "saf-create@localhost",
      },
    });
  }
}

export function hasSaflibSubmodule(cwd: string): boolean {
  const gitmodulesPath = join(cwd, ".gitmodules");
  if (existsSync(gitmodulesPath)) {
    const content = readFileSync(gitmodulesPath, "utf8");
    if (/\[submodule "saflib"\]/.test(content)) {
      return true;
    }
  }

  const saflibGitPath = join(cwd, "saflib", ".git");
  return existsSync(saflibGitPath);
}

export function existingSaflibMessage(
  productName: string,
  domain: string,
): string {
  return [
    "This repository already includes a saflib submodule.",
    "",
    "Use the existing product/init workflow from the monorepo root instead:",
    "",
    `  ${productInitCommand(productName, domain)}`,
    "",
    "See saflib/getting-started.md and saflib/product/docs/workflows/init.md for details.",
  ].join("\n");
}

export function validateProductName(productName: string): void {
  if (!PRODUCT_NAME_PATTERN.test(productName)) {
    throw new Error(
      `Invalid product name "${productName}". Use kebab-case starting with a letter (example: my-app).`,
    );
  }
}

export function resolveOrganizationName(
  productName: string,
  org?: string,
): string {
  const organizationName = (org ?? productName).trim();
  if (!PRODUCT_NAME_PATTERN.test(organizationName)) {
    throw new Error(
      `Invalid organization name "${organizationName}". Use kebab-case starting with a letter.`,
    );
  }
  return organizationName;
}

export function collisionPaths(
  cwd: string,
  productName: string,
  deployDir = DEFAULT_DEPLOY_DIR,
): string[] {
  return [join(cwd, productName), join(cwd, deployDir), join(cwd, ".github")].filter(
    (path) => existsSync(path),
  );
}

export function formatCollisionWarning(paths: string[], cwd: string): string {
  const relativePaths = paths.map((path) =>
    path.startsWith(cwd + "/") ? path.slice(cwd.length + 1) : path,
  );
  return [
    "The following paths already exist and product/init would overwrite parts of them:",
    ...relativePaths.map((path) => `- ${path}`),
    "",
    "Re-run with --force to continue anyway.",
  ].join("\n");
}

export function buildRootPackageJson(
  organizationName: string,
): PackageJsonShape {
  return {
    name: `@${organizationName}/${organizationName}`,
    private: true,
    description: "SAF monorepo",
    type: "module",
    scripts: {
      test: "vitest run",
      "test:watch": "vitest",
      "test:coverage": "npm run test:coverage --workspaces --if-present",
      lint: "eslint .",
      "lint:fix": "eslint --fix .",
      format: "prettier --write .",
      typecheck: "NODE_OPTIONS='--max-old-space-size=8192' vue-tsc -b",
      verify: "saf-verify",
    },
    workspaces: ["deploy/**", "saflib/**"],
    engines: {
      node: ">=22",
    },
    devDependencies: {
      "@saflib/monorepo": "*",
      prettier: "*",
      typescript: "~6.0.0",
      vitest: "^5.0.0",
      "vue-tsc": "*",
    },
    overrides: {
      "better-sqlite3": "12.11.1",
    },
  };
}

export function readPackageJson(cwd: string): PackageJsonShape | undefined {
  const packageJsonPath = join(cwd, "package.json");
  if (!existsSync(packageJsonPath)) {
    return undefined;
  }
  return JSON.parse(readFileSync(packageJsonPath, "utf8")) as PackageJsonShape;
}

export function ensureRootPackageJson(
  cwd: string,
  organizationName: string,
): PackageJsonShape {
  const packageJsonPath = join(cwd, "package.json");
  const existing = readPackageJson(cwd);

  if (!existing) {
    const created = buildRootPackageJson(organizationName);
    writeFileSync(
      packageJsonPath,
      `${JSON.stringify(created, null, 2)}\n`,
      "utf8",
    );
    return created;
  }

  if (!existing.name) {
    throw new Error(
      "package.json exists but has no name field. Add a scoped name like @my-org/my-org or start from an empty repository.",
    );
  }

  const workspaces = Array.from(
    new Set([...(existing.workspaces ?? []), "deploy/**", "saflib/**"]),
  ).sort();

  const updated = {
    ...existing,
    workspaces,
  };
  writeFileSync(
    packageJsonPath,
    `${JSON.stringify(updated, null, 2)}\n`,
    "utf8",
  );
  return updated;
}

/**
 * Copy `saflib/package.json` overrides into the product root **before** the first
 * `npm install`. Without this, npm resolves optional peers (e.g. vite) to latest
 * and locks them; later override sync often cannot rewrite that lock.
 *
 * Does not import `@saflib/monorepo` — that package is not linked until install.
 *
 * @param saflibPath — directory containing saflib's package.json (defaults to `{cwd}/saflib`)
 */
export function syncSaflibOverridesIntoProductRoot(
  cwd: string,
  saflibPath = join(cwd, "saflib"),
): string[] {
  const saflibPkgPath = join(saflibPath, "package.json");
  const productPkgPath = join(cwd, "package.json");
  if (!existsSync(saflibPkgPath)) {
    throw new Error(
      `saflib package.json is missing at ${saflibPkgPath}; add the saflib submodule before syncing overrides.`,
    );
  }
  if (!existsSync(productPkgPath)) {
    throw new Error(
      "product root package.json is missing; create it before syncing overrides.",
    );
  }

  const saflibPkg = JSON.parse(readFileSync(saflibPkgPath, "utf8")) as {
    overrides?: Record<string, string>;
  };
  const productPkg = JSON.parse(
    readFileSync(productPkgPath, "utf8"),
  ) as PackageJsonShape;
  const platformOverrides = saflibPkg.overrides ?? {};
  const nextOverrides = { ...(productPkg.overrides ?? {}) };
  const applied: string[] = [];

  for (const [name, version] of Object.entries(platformOverrides)) {
    if (nextOverrides[name] === version) continue;
    nextOverrides[name] = version;
    applied.push(`${name}@${version}`);
  }

  if (applied.length === 0) return applied;

  productPkg.overrides = nextOverrides;
  writeFileSync(
    productPkgPath,
    `${JSON.stringify(productPkg, null, 2)}\n`,
    "utf8",
  );
  return applied;
}

/** One `packages` entry of a v2/v3 package-lock.json. */
type LockPackage = Record<string, unknown> & { resolved?: string; link?: boolean };

/**
 * saflib's lockfile, re-rooted for a product that has saflib at `saflib/`:
 * saflib's workspace folders (and their nested node_modules) move under
 * `saflib/`, workspace links point there, and the root entry is dropped for
 * npm to rebuild from the product's package.json. Hoisted packages keep
 * their paths and versions.
 */
export function rerootSaflibLockfile(lock: {
  lockfileVersion?: number;
  packages?: Record<string, LockPackage>;
  [key: string]: unknown;
}): Record<string, unknown> {
  const packages: Record<string, LockPackage> = {};
  for (const [key, entry] of Object.entries(lock.packages ?? {})) {
    if (key === "") continue;
    const path = key.startsWith("node_modules/") ? key : `saflib/${key}`;
    packages[path] =
      entry.link && typeof entry.resolved === "string"
        ? { ...entry, resolved: `saflib/${entry.resolved}` }
        : entry;
  }
  const { name: _name, version: _version, packages: _packages, ...rest } = lock;
  return { ...rest, packages };
}

/**
 * Starts the product's package-lock.json from saflib's, before the first
 * `npm install`, so a new product gets the versions saflib was tested with
 * (and keeps up to date) rather than whatever is newest that day. npm then
 * resolves only what the product adds. Leaves an existing lockfile alone.
 *
 * @returns whether a lockfile was written
 */
export function seedLockfileFromSaflib(
  cwd: string,
  saflibPath = join(cwd, "saflib"),
): boolean {
  const target = join(cwd, "package-lock.json");
  const source = join(saflibPath, "package-lock.json");
  if (existsSync(target) || !existsSync(source)) return false;
  const lock = JSON.parse(readFileSync(source, "utf8")) as Parameters<
    typeof rerootSaflibLockfile
  >[0];
  writeFileSync(
    target,
    `${JSON.stringify(rerootSaflibLockfile(lock), null, 2)}\n`,
    "utf8",
  );
  return true;
}

export function addSaflibSubmodule(
  cwd: string,
  repo: string,
  ref: string,
  runCommand: BootstrapOptions["runCommand"] = defaultRunCommand,
): void {
  const saflibPath = join(cwd, "saflib");
  if (existsSync(saflibPath)) {
    throw new Error(
      "Path saflib/ already exists but is not configured as a submodule.",
    );
  }

  runCommand(`git submodule add ${shellQuote(repo)} saflib`, { cwd });
  runCommand(`git -C saflib checkout ${shellQuote(ref)}`, { cwd });
}

function defaultRunCommand(command: string, options: { cwd: string }): void {
  try {
    execSync(command, {
      cwd: options.cwd,
      stdio: "inherit",
      shell: "/bin/sh",
    });
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 1;
    throw new Error(
      `Command failed (exit ${status}): ${command}\n` +
        "See git/npm output above for details.",
    );
  }
}

export function runBootstrap(options: BootstrapOptions): void {
  const cwd = options.cwd;
  const log = options.log ?? defaultLog;
  const saflibRef = options.saflibRef ?? DEFAULT_SAFLIB_REF;
  const saflibPath = options.saflibPath ?? join(cwd, "saflib");
  const runCommand = options.runCommand ?? defaultRunCommand;

  log(
    `Bootstrapping SAF monorepo "${options.productName}" (${options.domain}) in ${cwd}`,
  );

  log("Validating product name…");
  validateProductName(options.productName);

  log("Checking git repository…");
  assertInsideGitRepository(cwd);

  log("Ensuring initial commit…");
  ensureInitialCommit(cwd);

  if (hasSaflibSubmodule(cwd)) {
    throw new Error(
      existingSaflibMessage(options.productName, options.domain),
    );
  }

  log("Checking for paths that would collide with product/init…");
  const collisions = collisionPaths(cwd, options.productName);
  if (collisions.length > 0 && !options.force) {
    throw new Error(formatCollisionWarning(collisions, cwd));
  }

  log("Creating root package.json…");
  ensureRootPackageJson(cwd, options.organizationName);

  log(`Adding saflib submodule (${DEFAULT_SAFLIB_REPO} @ ${saflibRef})…`);
  addSaflibSubmodule(cwd, DEFAULT_SAFLIB_REPO, saflibRef, runCommand);

  log("Applying monorepo root scaffold…");
  materializeMonorepoScaffold({ cwd, saflibPath, log });

  log("Syncing saflib platform overrides into product root (before install)…");
  const syncedOverrides = syncSaflibOverridesIntoProductRoot(cwd, saflibPath);
  if (syncedOverrides.length > 0) {
    log(`  pinned: ${syncedOverrides.join(", ")}`);
  } else {
    log("  overrides already aligned with saflib.");
  }

  log("Starting package-lock.json from saflib's…");
  if (!seedLockfileFromSaflib(cwd, saflibPath)) {
    log("  kept the existing lockfile (or saflib has none).");
  }

  log("Installing npm dependencies (workspace link pass)…");
  runCommand("npm install --ignore-scripts", { cwd });

  log("Installing npm dependencies…");
  runCommand("npm install", { cwd });

  // First install uses --ignore-scripts so native addons skip compile until
  // approved; rebuild after the real install.
  log("Approving better-sqlite3 install scripts…");
  runCommand("npm approve-scripts better-sqlite3", { cwd });
  runCommand("npm rebuild better-sqlite3", { cwd });

  log(`Running product/init for "${options.productName}"…`);
  runCommand(productInitCommand(options.productName, options.domain), { cwd });

  log("Bootstrap complete.");
}

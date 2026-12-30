import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The saflib checkout this command is part of. */
export const saflibRoot = (): string => path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** Where the dev site that `saf-dev-site up` starts is served. */
export const FLEET_SITE_URL = "http://localhost:3098";

const DOCKER_DIR = "dev-site/dev-site-docker";

/**
 * Compose arguments for saflib's own dev site with the products' ops sessions
 * mounted. Run from {@link saflibRoot}, with {@link fleetComposeEnv}.
 */
export const fleetComposeArgs = (command: "up" | "down" | "logs", productsCompose?: string): string[] => [
  "compose",
  "-f",
  `${DOCKER_DIR}/docker-compose.saflib.yaml`,
  "-f",
  `${DOCKER_DIR}/docker-compose.ops.yaml`,
  ...(productsCompose ? ["-f", productsCompose] : []),
  ...{ up: ["up", "-d"], down: ["down"], logs: ["logs", "--follow", "--no-log-prefix"] }[command],
];

/**
 * A compose file that mounts each repository's git directory, read-only, so its
 * branches can be reviewed. Not its checkout: that has files, such as local
 * secrets, that aren't in git.
 */
export const productsComposeFile = (gitDirs: { id: string; gitDir: string }[]): object => ({
  services: {
    site: {
      environment: { DEV_SITE_PRODUCTS_DIR: "/products" },
      volumes: gitDirs.map(({ id, gitDir }) => ({ type: "bind", source: gitDir, target: `/products/${id}`, read_only: true })),
    },
  },
});

/** Writes {@link productsComposeFile} for the repositories that are there, and returns its path. */
export function writeProductsCompose(file: string, repos: { id: string; repo: string }[]): string {
  const gitDirs = repos.flatMap(({ id, repo }) => {
    const args = ["rev-parse", "--path-format=absolute", "--git-common-dir"];
    const { status, stdout } = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
    return status === 0 ? [{ id, gitDir: stdout.trim() }] : [];
  });
  writeFileSync(file, JSON.stringify(productsComposeFile(gitDirs), null, 2));
  return file;
}

/**
 * The environment for docker and npm children: the compose files' variables,
 * without the prefix `npx --prefix saflib` leaves behind (it's relative to
 * the folder npx ran in, so npm would look in the wrong place).
 */
export function fleetComposeEnv(
  env: NodeJS.ProcessEnv,
  paths: { gitDir: string; opsDir: string; runnerDir: string },
): NodeJS.ProcessEnv {
  const { npm_config_prefix: _prefix, npm_config_local_prefix: _localPrefix, ...rest } = env;
  return { ...rest, SAF_GIT_DIR: paths.gitDir, SAF_DEV_SITE_OPS_DIR: paths.opsDir, SAF_DEV_SITE_RUNNER_DIR: paths.runnerDir };
}

/** {@link fleetComposeEnv} for this saflib checkout. */
export function fleetEnv(dirs: { opsDir: string; runnerDir: string }): NodeJS.ProcessEnv {
  const gitDir = execFileSync("git", ["rev-parse", "--absolute-git-dir"], { cwd: saflibRoot(), encoding: "utf8" }).trim();
  return fleetComposeEnv(process.env, { gitDir, ...dirs });
}

/** Runs commands in this saflib checkout with {@link fleetComposeEnv}, showing their output; throws when one fails. */
export function fleetRunner(dirs: { opsDir: string; runnerDir: string }): (command: string, args: string[]) => void {
  const cwd = saflibRoot();
  const env = fleetEnv(dirs);
  return (command, args) => {
    const { status } = spawnSync(command, args, { cwd, env, stdio: "inherit" });
    if (status !== 0) throw new Error(`${command} ${args[0]} failed (exit ${status ?? "?"})`);
  };
}

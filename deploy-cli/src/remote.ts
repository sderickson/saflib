import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectionArgs } from "./connection.ts";
import {
  describeTarget,
  requireRemote,
  type DeployConfig,
} from "./config.ts";
import { makeReleaseStamp, RELEASE_DIR, writeReleaseStamp } from "./release.ts";

/** Scripts this package runs on the server (`remote-scripts/*.sh`). */
export type RemoteScript =
  | "setup"
  | "pull"
  | "up"
  | "down"
  | "logs"
  | "purge"
  | "extract-assets"
  | "register-sites"
  | "live"
  | "rollback"
  | "sites"
  | "deployed";

const SCRIPTS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "remote-scripts",
);

/** Scripts that use sites.sh's functions (route registration, blue-green). */
const NEEDS_SITES = new Set<RemoteScript>([
  "up",
  "down",
  "register-sites",
  "live",
  "rollback",
]);

export function readRemoteScript(name: RemoteScript): string {
  const script = readFileSync(path.join(SCRIPTS_DIR, `${name}.sh`), "utf8");
  return NEEDS_SITES.has(name)
    ? `${readFileSync(path.join(SCRIPTS_DIR, "sites.sh"), "utf8")}\n${script}`
    : script;
}

/**
 * The deploy's name (the server folder's basename, e.g. `recipes`), which
 * names its blue-green compose projects. Local runs point
 * REMOTE_ASSETS_FOLDER_PATH elsewhere, so it's passed explicitly.
 */
function deployNameEnv(config: DeployConfig): Record<string, string> {
  const folder = config.env.REMOTE_ASSETS_FOLDER_PATH;
  const env: Record<string, string> = folder
    ? { SAF_DEPLOY_NAME: path.basename(folder) }
    : {};
  // Blue-green timing can be set per run, e.g. SAF_HEALTH_TIMEOUT=120.
  for (const key of ["SAF_HEALTH_TIMEOUT"]) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  return env;
}

/** Single-quotes a value for bash. */
/** `up`, which registers the deploy's edge routes (no-op without remote-assets/caddy/). */
export function upScript(): string {
  return readRemoteScript("up");
}

/** `rollback`'s setup, then `up` with the previous images pinned. */
export function rollbackScript(): string {
  const up = readFileSync(path.join(SCRIPTS_DIR, "up.sh"), "utf8");
  return `${readRemoteScript("rollback")}\n${up}`;
}

export function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

/**
 * What's piped to `ssh <host> 'bash -s'`: an optional `sudo -i` (unless
 * `REMOTE_SUDO=0` in env.remote), every env.remote value exported (compose
 * interpolates `$CONTAINER_REGISTRY`), `SUDO` for non-docker root steps,
 * `docker_cmd` for docker/compose (sudo passes `CONTAINER_REGISTRY`,
 * `SAF_COLOR` and `SAF_DATA_DIR` through, for compose to interpolate),
 * then the script.
 */
export function remotePayload(
  config: DeployConfig,
  script: string,
  extraEnv: Record<string, string> = {},
): string {
  const lines: string[] = [];
  // `exec`: the root shell reads the rest of the script in place of the login
  // shell. Without it, when the root shell exits (e.g. `set -e` on a failed
  // step) the login shell carries on with the remaining lines, unprivileged
  // and without the functions and `set -e` defined below.
  if (config.env.REMOTE_SUDO !== "0") lines.push("exec sudo -i");
  for (const [key, value] of Object.entries({
    ...config.env,
    ...deployNameEnv(config),
    ...extraEnv,
  })) {
    lines.push(`export ${key}=${shellQuote(value)}`);
  }
  lines.push('SUDO=$([ "$(id -u)" = 0 ] || echo sudo)');
  lines.push(
    "docker_cmd() {",
    '  if [ "$(id -u)" = 0 ]; then docker "$@";',
    '  else sudo CONTAINER_REGISTRY="$CONTAINER_REGISTRY" SAF_COLOR="${SAF_COLOR:-}" SAF_DATA_DIR="${SAF_DATA_DIR:-}" docker "$@"; fi',
    "}",
  );
  lines.push("set -e", script);
  return lines.join("\n") + "\n";
}

/**
 * Like {@link remotePayload}, for running a server script against the local
 * Docker (e.g. a prod-local stack): no sudo, and REMOTE_ASSETS_FOLDER_PATH
 * pointing at this deploy package's own remote-assets/.
 */
export function localPayload(config: DeployConfig, script: string): string {
  // Blue-green services locally: a prod-local overlay beside remote-assets/
  // (e.g. with prod-local env files), when the deploy has one.
  const blueGreenOverlay = path.join(
    config.deployDir,
    "docker-compose.blue-green.prod-local.yaml",
  );
  const env = {
    ...config.env,
    ...deployNameEnv(config),
    REMOTE_ASSETS_FOLDER_PATH: path.join(config.deployDir, "remote-assets"),
    SAF_DEPLOY_LOCAL: "1",
    ...(existsSync(blueGreenOverlay)
      ? { SAF_BLUE_GREEN_COMPOSE: blueGreenOverlay }
      : {}),
  };
  const lines: string[] = [];
  for (const [key, value] of Object.entries(env)) {
    lines.push(`export ${key}=${shellQuote(value)}`);
  }
  lines.push("SUDO=", 'docker_cmd() { docker "$@"; }', "set -e", script);
  return lines.join("\n") + "\n";
}

export async function runLocal(
  config: DeployConfig,
  script: string,
): Promise<void> {
  await run("bash", ["-s"], { input: localPayload(config, script) });
}

/** Runs `script` on the server over ssh, like {@link runRemote}, and returns its output. */
export async function captureRemote(
  config: DeployConfig,
  script: string,
): Promise<string> {
  const { sshHostname } = requireRemote(config);
  return new Promise((resolve, reject) => {
    const child = spawn("ssh", [...connectionArgs(sshHostname), sshHostname, "bash -s"], {
      stdio: ["pipe", "pipe", "inherit"],
    });
    let out = "";
    child.stdout!.setEncoding("utf8").on("data", (chunk: string) => (out += chunk));
    child.stdin!.end(remotePayload(config, script));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve(out) : reject(new Error(`ssh exited with ${code}`)),
    );
  });
}

export function run(
  command: string,
  args: string[],
  options: { input?: string; cwd?: string } = {},
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      stdio: [
        options.input === undefined ? "inherit" : "pipe",
        "inherit",
        "inherit",
      ],
    });
    if (options.input !== undefined) child.stdin!.end(options.input);
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args[0] ?? ""} exited with ${code}`)),
    );
  });
}

const announced = new Set<string>();

/**
 * Prints which target and host remote commands go to, once per deploy and
 * target, so it's never a surprise which machine is being touched.
 */
export function announceTarget(config: DeployConfig): void {
  const key = `${config.deployDir}\0${config.target ?? ""}`;
  if (announced.has(key)) return;
  announced.add(key);
  console.log(`Target: ${describeTarget(config)}`);
}

/** Runs `script` on the server over ssh, with env.remote available. */
export async function runRemote(
  config: DeployConfig,
  script: string,
  extraEnv: Record<string, string> = {},
): Promise<void> {
  const { sshHostname } = requireRemote(config);
  announceTarget(config);
  await run("ssh", [...connectionArgs(sshHostname), sshHostname, "bash -s"], {
    input: remotePayload(config, script, extraEnv),
  });
}

/**
 * Uploads `remote-assets/` to `REMOTE_ASSETS_FOLDER_PATH`: zip, sftp to
 * `REMOTE_ZIP_PATH`, then unzip and rsync on the server (rsync keeps
 * directory inodes, so containers' bind mounts survive).
 */
export async function syncAssets(config: DeployConfig): Promise<void> {
  const { sshHostname, remoteZipPath, remoteAssetsPath } =
    requireRemote(config);
  announceTarget(config);
  const zipName = "deploy-instance.zip";
  console.log(`Zipping remote-assets for ${sshHostname}:${remoteAssetsPath}…`);
  const assetsDir = path.join(config.deployDir, "remote-assets");
  // Outside the checkout: in it, it would be an uncommitted change, and the stamp would say so.
  const workDir = mkdtempSync(path.join(tmpdir(), "saf-release-"));
  const zipPath = path.join(workDir, zipName);
  // Stamp what this deploy ships (release/release.json, mounted into services
  // at /etc/saf/release/) so a config-only deploy still shows in the ops API.
  try {
    await run("zip", ["-qr", zipPath, "."], { cwd: assetsDir });
    writeReleaseStamp(workDir, makeReleaseStamp(assetsDir));
    await run("zip", ["-qr", zipPath, RELEASE_DIR], { cwd: workDir });
    console.log("Uploading…");
    await run("sftp", ["-q", ...connectionArgs(sshHostname), sshHostname], {
      input: `put ${shellQuote(zipPath)} ${shellQuote(`${remoteZipPath}/${zipName}`)}\nexit\n`,
    });
    console.log("Extracting on the server…");
    await runRemote(config, readRemoteScript("extract-assets"), {
      ZIP_NAME: zipName,
    });
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

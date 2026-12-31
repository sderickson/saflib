import { execFile, spawn, type ChildProcess } from "node:child_process";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import http from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";
import { agentHostsArgs, forwardInAgentArgs, jobNames, joinPublisherArgs, publishArgs, stackLogArgs, stackUrlArgs } from "./job-docker.ts";
import { newestMain } from "./saflib-version.ts";
import { STACK_LABEL, mountPoints, siteNames, stackAddress, stackCompose, stackProject, type ComposeConfig } from "./stack-compose.ts";

const exec = promisify(execFile);
const docker = async (args: string[], cwd?: string) => (await exec("docker", args, { cwd, env: bareEnv(), maxBuffer: 64 * 1024 * 1024 })).stdout.trim();

/** Compose fills `${...}` from the environment, and the runner's isn't for an agent's containers to see. */
const bareEnv = (): NodeJS.ProcessEnv => {
  const names = ["PATH", "HOME", "DOCKER_HOST", "DOCKER_CONFIG", "DOCKER_CONTEXT"];
  return Object.fromEntries(names.flatMap((name) => (process.env[name] ? [[name, process.env[name]]] : [])));
};

/** Where main's files are kept for a job's stack. */
const stackDir = (id: string) => path.join(homedir(), ".cache", "saf-dev-site", "stacks", id);

const COMPOSE_FILE = "docker-compose.yaml";
const READY_MS = 4 * 60_000;

/** The dev stacks a checkout's main branch has, by the folder each is in: `shop/dev`. */
export async function listStacks(repo: string): Promise<string[]> {
  const { stdout } = await exec("git", ["ls-tree", "-r", "--name-only", await newestMain(repo)], { cwd: repo, maxBuffer: 64 * 1024 * 1024 });
  return stdout.split("\n").filter((file) => file.endsWith(`/dev/${COMPOSE_FILE}`)).map((file) => path.dirname(file));
}

/** A product running from a job's clone. */
export interface Stack {
  url: string;
  /** Ends when it's stopped. */
  logs: ChildProcess;
}

/**
 * Runs one of a repository's dev stacks from a job's clone, in the job's
 * sealed network, and returns once its site answers. The stack's setup is
 * the main branch's; the images are the ones the developer already has. The
 * job's agent has to be running, and idle.
 */
export async function startStack(options: { id: string; repo: string; stack: string; onLog: (chunk: string) => void }): Promise<Stack> {
  const { id, repo, stack, onLog } = options;
  if (!(await listStacks(repo)).includes(stack)) throw new Error(`The main branch has no dev stack in ${stack}.`);
  const root = stackDir(id);
  await exportMain(repo, root);
  const config = await readConfig(path.join(root, stack, COMPOSE_FILE), root);
  const { port, url, domain, hosts } = stackAddress(config);
  await requireImages(config, stack);
  const file = path.join(root, "saf-stack.json");
  const compose = stackCompose(config, id, root);
  await makeMountPoints(compose);
  await writeFile(file, JSON.stringify(compose, null, 2));

  const forward = await readFile(path.join(import.meta.dirname, "forward-main.ts"), "utf8");
  // First, since the port may be taken: by the developer's own stack, or another job's.
  await docker(publishArgs(id, port, forward)).catch((error: { stderr?: string }) => {
    if (/port is already allocated|address already in use/.test(error.stderr ?? "")) {
      throw new Error(`Port ${port} is taken. Stop your own dev stack, or the other job's, and try again.`);
    }
    throw error;
  });
  await docker(joinPublisherArgs(id));
  await docker(["compose", "-f", file, "up", "--detach", "--quiet-pull"]);
  const logs = followLogs(id, onLog);
  await docker(forwardInAgentArgs(id, port, forward));
  await docker(agentHostsArgs(id, [...new Set([...hosts, ...(await siteHosts(config, root, domain))])]));
  await ready(hosts, port, file);
  await docker(stackUrlArgs(id, url));
  return { url, logs };
}

/** Stops a job's stack. Its data stays until {@link deleteStack}. */
export async function stopStack(id: string): Promise<void> {
  const own = ["--filter", `label=com.docker.compose.project=${stackProject(id)}`];
  const containers = await docker(["ps", "-aq", ...own]);
  await docker(["rm", "-f", jobNames(id).publisher, ...containers.split("\n").filter(Boolean)]);
  await docker(stackUrlArgs(id, null));
}

/** Deletes what a stopped stack left. */
export async function deleteStack(id: string): Promise<void> {
  const volumes = await docker(["volume", "ls", "-q", "--filter", `label=${STACK_LABEL}=${id}`]);
  if (volumes) await docker(["volume", "rm", "-f", ...volumes.split("\n")]);
  await rm(stackDir(id), { recursive: true, force: true });
}

async function exportMain(repo: string, to: string): Promise<void> {
  await rm(to, { recursive: true, force: true });
  await mkdir(to, { recursive: true, mode: 0o700 });
  const tar = `${to}.tar`;
  await exec("git", ["archive", "--output", tar, await newestMain(repo)], { cwd: repo });
  await exec("tar", ["-xf", tar, "-C", to]);
  await rm(tar);
}

/** Docker can't make these itself, in a folder that's mounted read-only. */
async function makeMountPoints(compose: Parameters<typeof mountPoints>[0]): Promise<void> {
  for (const { at, source } of mountPoints(compose)) {
    const isFile = source !== undefined && (await stat(source)).isFile();
    await mkdir(isFile ? path.dirname(at) : at, { recursive: true });
    if (isFile) await writeFile(at, "", { flag: "a" });
  }
}

/** Compose's own reading of a stack's file. An env file that isn't in git, where secrets are, is taken as empty. */
async function readConfig(file: string, root: string): Promise<ComposeConfig> {
  for (;;) {
    try {
      return JSON.parse(await docker(["compose", "-f", file, "config", "--format", "json"], path.dirname(file)));
    } catch (error) {
      const missing = /env file (\S+) not found/.exec((error as { stderr?: string }).stderr ?? "")?.[1];
      if (!missing || path.relative(root, missing).startsWith("..")) throw error;
      await writeFile(missing, "");
    }
  }
}

/** The hosts named in the settings of the stack's web server: some, like the security tests' other site, are nowhere else. */
async function siteHosts(config: ComposeConfig, root: string, domain: string): Promise<string[]> {
  const folders = (config.services.caddy?.volumes ?? []).flatMap(({ type, source }) => (type === "bind" && source?.startsWith(`${root}/`) ? [source] : []));
  const files = await Promise.all(folders.map(async (folder) => (await readdir(folder, { recursive: true })).map((name) => path.join(folder, name))));
  const texts = await Promise.all(files.flat().filter((file) => path.basename(file).endsWith("Caddyfile")).map((file) => readFile(file, "utf8")));
  return siteNames(texts.join("\n"), domain);
}

async function requireImages(config: ComposeConfig, stack: string): Promise<void> {
  const images = [...new Set(Object.values(config.services).flatMap(({ image }) => image ?? []))];
  const missing = (await Promise.all(images.map((image) => docker(["image", "inspect", "-f", "ok", image]).then(() => null, () => image)))).filter((image) => image !== null);
  if (missing.length) throw new Error(`There's no image ${missing.join(", ")} here. Start the dev stack in ${stack} yourself once, which gets them.`);
}

/** Gives the stack's output to `onLog`, and to the agent as a file. */
function followLogs(id: string, onLog: (chunk: string) => void): ChildProcess {
  const child = spawn("docker", ["compose", "-p", stackProject(id), "logs", "--follow", "--no-color"], { stdio: ["ignore", "pipe", "ignore"] });
  const file = spawn("docker", stackLogArgs(id), { stdio: ["pipe", "ignore", "ignore"] });
  // The agent's container may go first.
  file.stdin.on("error", () => {});
  child.stdout.pipe(file.stdin);
  child.stdout.setEncoding("utf8").on("data", onLog);
  return child;
}

/**
 * Waits until every app and service answers with something other than a
 * server error: the front page is only a file, and does long before the rest.
 */
async function ready(hosts: string[], port: number, file: string): Promise<void> {
  let waiting = hosts;
  const suffix = port === 80 ? "" : `:${port}`;
  for (const end = Date.now() + READY_MS; Date.now() < end; await sleep(1000)) {
    const answers = await Promise.all(waiting.map((host) => status(`${host}${suffix}`, port)));
    waiting = waiting.filter((_, i) => answers[i]! >= 500);
    if (!waiting.length) return;
    const failed = await docker(["compose", "-f", file, "ps", "-a", "--format", "{{.Service}} {{.State}} {{.ExitCode}}"]);
    if (!failed) throw new Error("It was stopped.");
    const exited = failed.split("\n").find((line) => / exited [1-9]/.test(line));
    if (exited) throw new Error(`${exited.split(" ")[0]} stopped with an error; see the log.`);
  }
  throw new Error(`${waiting.join(", ")} didn't answer in ${READY_MS / 60_000} minutes; see the log.`);
}

const status = (host: string, port: number): Promise<number> =>
  new Promise((resolve) => {
    const req = http.get({ host: "127.0.0.1", port, headers: { host }, timeout: 5000 }, (res) => {
      res.resume();
      resolve(res.statusCode ?? 599);
    });
    req.on("timeout", () => req.destroy()).on("error", () => resolve(599));
  });

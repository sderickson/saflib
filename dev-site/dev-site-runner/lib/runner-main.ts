/**
 * The runner's process: `saf-dev-site up` starts it, with its settings
 * (the Claude token among them) as JSON on stdin so they're in no process
 * list or file. Ends on SIGTERM, stopping the jobs' containers.
 */
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";
import { text } from "node:stream/consumers";
import * as operations from "#internal/jobs.ts";
import { saveRunnerAddress } from "./runner-client.ts";
import { createRunnerServer } from "#internal/runner-server.ts";
import { Deployments } from "#internal/deployments.ts";
import { Landings } from "#internal/landings.ts";
import { publishNotes } from "#internal/publish-notes.ts";
import { Runner, type JobTarget } from "#internal/runner.ts";
import { saflibVersions } from "#internal/saflib-version.ts";

/** What the runner is told when it starts. */
export interface RunnerSettings {
  /** Where conversations are kept. */
  dir: string;
  /** Where it saves its address. */
  addressDir: string;
  opsDir: string;
  /** The Claude token. */
  token: string;
  targets: JobTarget[];
  /** The dev site, to publish review notes to. */
  siteUrl: string;
  /** Lands a branch, run in its repository with `--branch` and `--repo` added: a program and its arguments. */
  landCommand: string[];
  /** Deploys a repository, run in it with `--branch` and `--repo` added where they apply: a program and its arguments. */
  deployCommand: string[];
}

const settings: RunnerSettings = JSON.parse(await text(process.stdin));
const log = (line: string) => console.log(`${new Date().toLocaleTimeString("en-GB")} [jobs] ${line}`);
const runner = new Runner({ ...settings, log, targets: () => settings.targets, operations, saflibVersions, publish: publishNotes(settings.siteUrl) });
await runner.load();

const secret = randomBytes(32).toString("base64url");
const landings = new Landings(settings.targets, settings.landCommand, log);
const deployments = new Deployments(settings.targets, settings.deployCommand, settings.addressDir, log);
await deployments.load();
const server = createRunnerServer({ runner, landings, deployments, repos: settings.targets }, secret);
// Loopback: Docker Desktop passes the dev site's container through to it, and nothing else on the network gets here.
server.listen(0, "127.0.0.1", async () => {
  await saveRunnerAddress(settings.addressDir, { port: (server.address() as AddressInfo).port, secret, pid: process.pid });
  log(`runner ${process.pid} is ready`);
});

process.on("SIGTERM", () => {
  server.close();
  void Promise.allSettled([runner.close(), landings.close(), deployments.close()]).finally(() => process.exit(0));
});

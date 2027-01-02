#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/**
 * `npm run dev-site:try`: this checkout's dev site, for working on it. Vite
 * serves the pages, and the API runs from source, with data of its own and a
 * runner that only pretends to land and deploy.
 */
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { startPretendOps } from "@saflib/dev-site-runner/lib/pretend-ops";
import { createPretendProduct, startPretendRunner } from "@saflib/dev-site-runner/lib/pretend-runner";

const { values } = parseArgs({
  options: { port: { type: "string", default: "3197" }, fail: { type: "boolean", default: false }, notes: { type: "string", default: "http://localhost:3098" } },
});

const here = import.meta.dirname;
const root = path.resolve(here, "../../../..");
const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "dev-site-try-")));
const url = `http://localhost:${values.port}`;

const shop = path.join(dir, "shop");
const notes = createPretendProduct(shop);
// As the real site sees products: each one's git folder, by its name.
mkdirSync(path.join(dir, "products"));
symlinkSync(path.join(shop, ".git"), path.join(dir, "products", "shop"));
const runner = await startPretendRunner({ addressDir: path.join(dir, "runner"), repos: { saflib: root, shop }, fail: values.fail });
const ops = await startPretendOps({ opsDir: path.join(dir, "ops"), shop });

const apiPort = await freePort();
const api = `http://127.0.0.1:${apiPort}`;
const node = ["--experimental-strip-types", "--disable-warning=ExperimentalWarning"];
const children: ChildProcess[] = [
  spawn(process.execPath, [...node, "--watch", "--watch-preserve-output", path.join(here, "try-api.ts")], {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DEV_SITE_SERVICE_HTTP_HOST: `127.0.0.1:${apiPort}`,
      DEV_SITE_PUBLIC_HTTP_URL: url,
      DEV_SITE_REPO_ROOT: root,
      DEV_SITE_DB_PATH: path.join(dir, "dev-site.sqlite"),
      DEV_SITE_PRODUCTS_DIR: path.join(dir, "products"),
      DEV_SITE_OPS_DIR: path.join(dir, "ops"),
      DEV_SITE_RUNNER_DIR: path.join(dir, "runner"),
    },
  }),
  spawn(path.join(root, "node_modules/.bin/vite"), ["--host", "127.0.0.1", "--port", values.port, "--strictPort", "--clearScreen", "false"], {
    cwd: path.resolve(here, "../../clients/app"),
    stdio: "inherit",
    env: { ...process.env, DEV_SITE_API_PROXY_TARGET: api, VITE_DEV_SITE_TITLE: "Dev Site, trying it out: nothing lands or deploys" },
  }),
];

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  ops.close();
  void Promise.allSettled([runner.close(), ...children.map((child) => child.exitCode !== null || new Promise((resolve) => child.once("exit", resolve)))]).then(() => {
    rmSync(dir, { recursive: true, force: true });
    process.exit(code);
  });
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
for (const child of children) child.on("exit", () => stop(1));

while (!stopping && !(await fetch(`${api}/api/sharing`).then(({ ok }) => ok, () => false))) await sleep(200);
await put({ repo: "@shop", head: notes.branch, markdown: notes.markdown });
const branch = execFileSync("git", ["branch", "--show-current"], { cwd: root, encoding: "utf8" }).trim();
const copied = branch && (await copyNotes(branch));
console.log(`\nTry the dev site at ${url}. Nothing lands or deploys from it.`);
console.log(`  A branch to approve, land and deploy: ${url}/review?repo=@shop&head=${notes.branch}`);
if (copied) console.log(`  This branch's review, copied from ${values.notes}: ${url}/review?head=${encodeURIComponent(branch)}`);
console.log("Ctrl-C stops it and throws its data away.\n");

/** Copies the review notes a dev site has for this branch. False when it has none, or isn't running. */
async function copyNotes(head: string): Promise<boolean> {
  const found = await fetch(`${values.notes}/api/review/narrative?head=${encodeURIComponent(head)}`, { signal: AbortSignal.timeout(20_000) })
    .then((response) => (response.ok ? (response.json() as Promise<{ narrative: { markdown: string; base: string } | null }>) : null))
    .catch(() => null);
  return found?.narrative ? put({ head, base: found.narrative.base, markdown: found.narrative.markdown }) : false;
}

async function put(body: { repo?: string; base?: string; head: string; markdown: string }): Promise<boolean> {
  const response = await fetch(`${api}/api/review/narrative`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!response.ok) console.error(`Couldn't save the review notes of ${body.head}: ${await response.text()}`);
  return response.ok;
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer().on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      server.close(() => resolve(port));
    });
  });
}

import { mkdirSync } from "node:fs";
import path from "node:path";
import { defaultDeps } from "@saflib/ops-http/ops-session";
import { FLEET_SITE_URL, fleetComposeArgs, fleetRunner, writeProductsCompose } from "./fleet-compose.ts";
import { productRepos } from "./job-targets.ts";
import { connectProducts, opsConnectDir } from "./ops-connect.ts";
import { readClaudeTokenRef, readGithubTokenRef, readProducts } from "./products.ts";
import { signOutOfSecrets } from "./read-secret.ts";
import { runnerDir, startRunner, stopRunner } from "./runner-process.ts";

/** Signs in to each product's ops API, then starts the job runner and the dev site, both in the background. */
export async function fleetUp(options: { products: string; build: boolean }): Promise<void> {
  const productsFile = path.resolve(options.products);
  const products = readProducts(productsFile);
  const repos = productRepos(products, productsFile);
  const opsDir = opsConnectDir();
  const deps = { ...defaultDeps({ staySignedIn: true }), sessionDir: opsDir, out: () => {} };
  // One approval does for all of them.
  try {
    for (const result of await connectProducts(deps, products)) {
      const status = { connected: "signed in", "still-connected": "still signed in", failed: "NOT signed in" }[result.status];
      console.log(`  ${result.id}: ${status}${result.message ? ` (${result.message})` : ""}`);
    }

    // Without it the dev site still works, so this doesn't stop the rest.
    const jobs = await Promise.resolve()
      .then(() => startRunner({ repos, tokenRef: readClaudeTokenRef(productsFile), githubTokenRef: readGithubTokenRef(productsFile) }))
      .catch((error: unknown) => `NOT running (${error instanceof Error ? error.message : error})`);
    console.log(`  agent jobs: ${jobs}`);
  } finally {
    signOutOfSecrets();
  }

  // It's mounted even when there's no runner, and Docker would make it as root.
  mkdirSync(runnerDir(), { recursive: true, mode: 0o700 });
  const run = fleetRunner({ opsDir, runnerDir: runnerDir() });
  if (options.build) run("npm", ["exec", "saf-docker", "--", "build", "@saflib/dev-site-docker"]);
  const productsCompose = writeProductsCompose(path.join(path.dirname(runnerDir()), "products.compose.json"), repos);
  run("docker", fleetComposeArgs("up", productsCompose));
  console.log(`Dev site: ${FLEET_SITE_URL} (ops: ${FLEET_SITE_URL}/ops, jobs: ${FLEET_SITE_URL}/jobs)`);
}

/** Stops what {@link fleetUp} started, agents at work included. */
export async function fleetDown(): Promise<void> {
  await stopRunner();
  fleetRunner({ opsDir: opsConnectDir(), runnerDir: runnerDir() })("docker", fleetComposeArgs("down"));
}

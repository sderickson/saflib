import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Command } from "commander";
import { defaultDeps } from "@saflib/ops-http/ops-session";
import { FLEET_SITE_URL, fleetComposeArgs, fleetRunner, writeProductsCompose } from "../../src/fleet-compose.ts";
import { connectProducts, opsConnectDir } from "../../src/ops-connect.ts";
import { productRepos } from "../../src/job-targets.ts";
import { PRODUCTS_FILE, readClaudeTokenRef, readProducts } from "../../src/products.ts";
import { runnerDir, startRunner } from "../../src/runner-process.ts";

export const addUpCommand = (program: Command) => {
  program
    .command("up")
    .description(
      `Start one dev site for all your products, from the folder their repositories are in: signs in to each product's ops API (${PRODUCTS_FILE}) through 1Password, starts the agent job runner, then serves ${FLEET_SITE_URL}. Run it again to renew the sign-ins, which last 8 hours.`,
    )
    .option("--products <file>", "The products file", PRODUCTS_FILE)
    .option("--no-build", "Use the dev-site image as it is, without rebuilding it")
    .action(async (options: { products: string; build: boolean }) => {
      const productsFile = path.resolve(options.products);
      const products = readProducts(productsFile);
      const repos = productRepos(products, productsFile);
      const opsDir = opsConnectDir();
      const deps = { ...defaultDeps(), sessionDir: opsDir, out: () => {} };
      for (const result of await connectProducts(deps, products)) {
        const status = { connected: "signed in", "still-connected": "still signed in", failed: "NOT signed in" }[result.status];
        console.log(`  ${result.id}: ${status}${result.message ? ` (${result.message})` : ""}`);
      }

      // Without it the dev site still works, so this doesn't stop the rest.
      const jobs = await Promise.resolve()
        .then(() => startRunner({ repos, tokenRef: readClaudeTokenRef(productsFile) }))
        .catch((error: unknown) => `NOT running (${error instanceof Error ? error.message : error})`);
      console.log(`  agent jobs: ${jobs}`);

      // It's mounted even when there's no runner, and Docker would make it as root.
      mkdirSync(runnerDir(), { recursive: true, mode: 0o700 });
      const run = fleetRunner({ opsDir, runnerDir: runnerDir() });
      if (options.build) run("npm", ["exec", "saf-docker", "--", "build", "@saflib/dev-site-docker"]);
      const productsCompose = writeProductsCompose(
        path.join(path.dirname(runnerDir()), "products.compose.json"),
        repos,
      );
      run("docker", fleetComposeArgs("up", productsCompose));
      console.log(`Dev site: ${FLEET_SITE_URL} (ops: ${FLEET_SITE_URL}/ops, jobs: ${FLEET_SITE_URL}/jobs)`);
    });
};

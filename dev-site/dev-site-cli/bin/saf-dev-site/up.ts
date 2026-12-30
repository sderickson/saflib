import path from "node:path";
import type { Command } from "commander";
import { defaultDeps } from "@saflib/ops-http/ops-session";
import { FLEET_SITE_URL, fleetComposeArgs, fleetRunner } from "../../src/fleet-compose.ts";
import { connectProducts, opsConnectDir } from "../../src/ops-connect.ts";
import { PRODUCTS_FILE, readProducts } from "../../src/products.ts";

export const addUpCommand = (program: Command) => {
  program
    .command("up")
    .description(
      `Start one dev site for all your products, from the folder their repositories are in: signs in to each product's ops API (${PRODUCTS_FILE}) through 1Password, then serves ${FLEET_SITE_URL}. Run it again to renew the sign-ins, which last 8 hours.`,
    )
    .option("--products <file>", "The products file", PRODUCTS_FILE)
    .option("--no-build", "Use the dev-site image as it is, without rebuilding it")
    .action(async (options: { products: string; build: boolean }) => {
      const products = readProducts(path.resolve(options.products));
      const opsDir = opsConnectDir();
      const deps = { ...defaultDeps(), sessionDir: opsDir, out: () => {} };
      for (const result of await connectProducts(deps, products)) {
        const status = { connected: "signed in", "still-connected": "still signed in", failed: "NOT signed in" }[result.status];
        console.log(`  ${result.id}: ${status}${result.message ? ` (${result.message})` : ""}`);
      }

      const run = fleetRunner(opsDir);
      if (options.build) run("npm", ["exec", "saf-docker", "--", "build", "@saflib/dev-site-docker"]);
      run("docker", fleetComposeArgs("up"));
      console.log(`Dev site: ${FLEET_SITE_URL} (ops: ${FLEET_SITE_URL}/ops)`);
    });
};

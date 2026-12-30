import type { Command } from "commander";
import { FLEET_SITE_URL } from "../../src/fleet-compose.ts";
import { fleetUp } from "../../src/fleet-up.ts";
import { PRODUCTS_FILE } from "../../src/products.ts";

export const addUpCommand = (program: Command) => {
  program
    .command("up")
    .description(
      `Start one dev site for all your products, from the folder their repositories are in: signs in to each product's ops API (${PRODUCTS_FILE}) through 1Password, starts the agent job runner, then serves ${FLEET_SITE_URL}. Run it again to renew the sign-ins, which last 8 hours.`,
    )
    .option("--products <file>", "The products file", PRODUCTS_FILE)
    .option("--no-build", "Use the dev-site image as it is, without rebuilding it")
    .action(fleetUp);
};

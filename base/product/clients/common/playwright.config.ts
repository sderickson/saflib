// Hack - load env a better way, but not dotenv, it's endless pushing dotenvx
// These are prod-local's. To run against the dev stack, set its port:
// PUBLIC_HTTP_PORT=8100 npm run test:e2e
process.env.DOMAIN ??= "base.docker.localhost";
process.env.PROTOCOL ??= "http";

export { default } from "@saflib/playwright/playwright.config";

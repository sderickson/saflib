import { createSafClient } from "@saflib/sdk";
import type { paths } from "@saflib/ops-spec";

let apiSubdomain = "api";
let client: ReturnType<typeof createSafClient<paths>> | null = null;

/** Point the client at another API subdomain (see config/api-host.ts). */
export function setApiSubdomain(subdomain: string) {
  apiSubdomain = subdomain;
  client = null;
}

/** Shared openapi-fetch client for the product API host. */
export const getClient = () => {
  if (!client) {
    client = createSafClient<paths>(apiSubdomain);
  }
  return client;
};

import { createSafClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/ops-spec";

let client: ReturnType<typeof createSafClient<paths>> | null = null;
let clientSubdomain = "";

/**
 * Shared openapi-fetch client for the product API host (`api` unless
 * configured; see configureApiSubdomain in @saflib/sdk).
 */
export const getClient = () => {
  const subdomain = getApiSubdomain();
  if (!client || clientSubdomain !== subdomain) {
    client = createSafClient<paths>(subdomain);
    clientSubdomain = subdomain;
  }
  return client;
};

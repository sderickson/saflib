import { createSafClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/audit-spec/types";

let client: ReturnType<typeof createSafClient<paths>> | null = null;

/** Shared openapi-fetch client for the product API host (`api` unless configured; see configureApiSubdomain in @saflib/sdk). */
export const getClient = () => {
  if (!client) {
    client = createSafClient<paths>(getApiSubdomain());
  }
  return client;
};

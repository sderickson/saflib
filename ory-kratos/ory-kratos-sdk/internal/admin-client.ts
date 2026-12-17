import { createSafClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/ory-kratos-spec";

let client: ReturnType<typeof createSafClient<paths>> | null = null;

/**
 * Shared openapi-fetch client for the admin identities API on the product
 * API host (`api` unless configured; see configureApiSubdomain in @saflib/sdk). Kratos's own Frontend API has its own client
 * (kratos-client.ts).
 */
export const getClient = () => {
  if (!client) {
    client = createSafClient<paths>(getApiSubdomain());
  }
  return client;
};

/** One identity's query key. The lookup fills it; a list page primes it for each identity it returns. */
export const identityKey = (id: string) => ["identity", id] as const;

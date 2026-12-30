import { createSafClient, createSameOriginClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/ops-spec";
import { useProvidedOpsApi } from "../lib/ops-api.ts";

type Client = ReturnType<typeof createSafClient<paths>>;

let client: Client | null = null;
let clientSubdomain = "";
const providedClients = new Map<string, Client>();

/**
 * Shared openapi-fetch client for the product API host (`api` unless
 * configured; see configureApiSubdomain in @saflib/sdk), or for the API the
 * calling component was given with `provideOpsApi`. Call it during setup.
 */
export const getClient = (): Client => {
  const provided = useProvidedOpsApi();
  if (provided) {
    let providedClient = providedClients.get(provided.basePath);
    if (!providedClient) {
      providedClient = createSameOriginClient<paths>(provided.basePath);
      providedClients.set(provided.basePath, providedClient);
    }
    return providedClient;
  }
  const subdomain = getApiSubdomain();
  if (!client || clientSubdomain !== subdomain) {
    client = createSafClient<paths>(subdomain);
    clientSubdomain = subdomain;
  }
  return client;
};

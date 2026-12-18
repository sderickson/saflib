import { createSafClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/support-spec";

let client: ReturnType<typeof createSafClient<paths>> | null = null;
let clientSubdomain: string | null = null;

/**
 * Shared openapi-fetch client for the support API: the product API's host
 * (`api` unless configured; see configureApiSubdomain in @saflib/sdk), or
 * the `support` override there. Rebuilt when that changes.
 */
export const getClient = () => {
  const subdomain = getApiSubdomain("support");
  if (!client || clientSubdomain !== subdomain) {
    client = createSafClient<paths>(subdomain);
    clientSubdomain = subdomain;
  }
  return client;
};

/** Query keys for the user's own tickets; mutations invalidate the list and the ticket. */
export const supportKeys = {
  all: ["support", "tickets"] as const,
  ticket: (id: string) => ["support", "tickets", id] as const,
};

/** Query keys for the admin routes; admin mutations invalidate them all. */
export const adminSupportKeys = {
  all: ["admin", "support", "tickets"] as const,
  list: (filter: { status?: string[]; assignee?: string }) => ["admin", "support", "tickets", "list", filter] as const,
  ticket: (id: string) => ["admin", "support", "tickets", id] as const,
};

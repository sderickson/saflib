import { createSafClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/cron-spec";

let client: ReturnType<typeof createSafClient<paths>> | null = null;

/** Shared openapi-fetch client for the product API host (`api` unless configured; see configureApiSubdomain in @saflib/sdk). */
export const getClient = () => {
  if (!client) {
    client = createSafClient<paths>(getApiSubdomain());
  }
  return client;
};

/** The cron job list's query key; changing a job's settings invalidates it. */
export const CRON_JOBS_KEY = ["cron", "jobs"] as const;

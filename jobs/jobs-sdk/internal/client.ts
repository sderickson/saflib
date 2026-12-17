import { createSafClient, getApiSubdomain } from "@saflib/sdk";
import type { paths } from "@saflib/jobs-spec";

let client: ReturnType<typeof createSafClient<paths>> | null = null;

/** Shared openapi-fetch client for the product API host (`api` unless configured; see configureApiSubdomain in @saflib/sdk). */
export const getClient = () => {
  if (!client) {
    client = createSafClient<paths>(getApiSubdomain());
  }
  return client;
};

/** The prefix of every jobs query's key; retrying or cancelling a job invalidates them all. */
export const JOBS_KEY = ["jobs"] as const;

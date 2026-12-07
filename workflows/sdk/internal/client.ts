import type { paths } from "@saflib/workflows-spec";
import { createSameOriginClient } from "@saflib/sdk";

/**
 * An `openapi-fetch` client for the workflows API. The API is mounted into the
 * app that serves the page (dev-site-http), so requests stay on the page's own
 * origin.
 */
export function createWorkflowsClient() {
  return createSameOriginClient<paths>();
}

import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { paths } from "@saflib/dev-site-spec";
import { createSafClient, createSameOriginClient } from "@saflib/sdk";

/**
 * An `openapi-fetch` client for the dev-site API.
 *
 * - Pass a short subdomain (e.g. `"test"`) for the usual SAF `subdomain.host`
 *   client (component tests / MSW).
 * - Pass `""` for same-origin requests (the SPA behind the Vite proxy or
 *   Express static), which is how the dev site runs.
 */
export function createDevSiteClient(subdomain: string) {
  return subdomain === "" ? createSameOriginClient<paths>() : createSafClient<paths>(subdomain);
}

/** A query's `repo` parameter (a submodule's path), only when there is one. */
export function repoParam(repo: MaybeRefOrGetter<string | null | undefined>): { repo?: string } {
  const r = toValue(repo);
  return r ? { repo: r } : {};
}

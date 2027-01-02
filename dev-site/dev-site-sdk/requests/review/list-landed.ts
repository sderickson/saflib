import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/** A repository's landed branches, newest first, up to `limit` of them. */
export function useLandedReviews(subdomain: string, repo: MaybeRefOrGetter<string | null>, limit: MaybeRefOrGetter<number>) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listLandedReviews"][200], TanstackError>({
    queryKey: ["dev-site", "review-landed", repo, limit],
    staleTime: 30_000,
    // Showing more keeps those already there on the page.
    placeholderData: keepPreviousData,
    queryFn: () => handleClientMethod(client.GET("/api/review/landed", { params: { query: { limit: toValue(limit), ...repoParam(repo) } } })),
  });
}

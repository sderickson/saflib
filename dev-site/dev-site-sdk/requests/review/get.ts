import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/** The branch review of `head` against its fork point with `base` (built on the server, cached per commit pair). */
export function useBranchReview(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getBranchReview"][200], TanstackError>({
    queryKey: ["dev-site", "review", base, head, repo],
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review", { params: { query: { base: toValue(base) || undefined, head: toValue(head), ...repoParam(repo) } } }),
      ),
  });
}

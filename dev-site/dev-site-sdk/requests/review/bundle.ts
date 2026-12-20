import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/** Every change a bundle's commits made, and every file they touched (`unassigned` for commits in no bundle). */
export function useReviewBundleItems(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  bundle: MaybeRefOrGetter<string | null>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getReviewBundleItems"][200], TanstackError>({
    queryKey: ["dev-site", "review-bundle", base, head, bundle, repo],
    enabled: () => Boolean(toValue(bundle)),
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review/bundle", {
          params: { query: { base: toValue(base) || undefined, head: toValue(head), bundle: toValue(bundle)!, ...repoParam(repo) } },
        }),
      ),
  });
}

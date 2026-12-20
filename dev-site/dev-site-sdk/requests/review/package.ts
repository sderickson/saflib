import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/** Every change item and changed file for one package in the branch review. */
export function useBranchReviewPackage(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  packageName: MaybeRefOrGetter<string | null>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getBranchReviewPackage"][200], TanstackError>({
    queryKey: ["dev-site", "review-package", base, head, packageName, repo],
    enabled: () => Boolean(toValue(packageName)),
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review/package", {
          params: { query: { base: toValue(base) || undefined, head: toValue(head), package: toValue(packageName)!, ...repoParam(repo) } },
        }),
      ),
  });
}

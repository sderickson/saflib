import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/** The product's package graph at a commit (works for unanalyzed commits). */
export function usePackageGraph(
  subdomain: string,
  hash: MaybeRefOrGetter<string>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<
    DevSiteResponseBody["getCommitPackageGraph"][200],
    TanstackError
  >({
    queryKey: ["dev-site", "package-graph", hash],
    enabled: () => Boolean(toValue(hash)),
    staleTime: Infinity,
    queryFn: () => {
      return handleClientMethod(
        client.GET("/api/commits/{hash}/package-graph", {
          params: { path: { hash: toValue(hash) } },
        }),
      );
    },
  });
}

import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useCommit(subdomain: string, hash: MaybeRefOrGetter<string>) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getCommits"][200], TanstackError>({
    queryKey: ["dev-site", "commit", hash],
    enabled: () => Boolean(toValue(hash)),
    queryFn: () => {
      return handleClientMethod(
        client.GET("/api/commits/{hash}", {
          params: { path: { hash: toValue(hash) } },
        }),
      );
    },
  });
}

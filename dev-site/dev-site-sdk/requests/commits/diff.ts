import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useCommitDiff(
  subdomain: string,
  from_hash: MaybeRefOrGetter<string>,
  to_hash: MaybeRefOrGetter<string>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["diffCommits"][200], TanstackError>({
    queryKey: ["dev-site", "diff", from_hash, to_hash],
    enabled: () => Boolean(toValue(from_hash) && toValue(to_hash)),
    queryFn: () => {
      return handleClientMethod(
        client.GET("/api/commits/{hash}/diff/{other_hash}", {
          params: {
            path: {
              hash: toValue(from_hash),
              other_hash: toValue(to_hash),
            },
          },
        }),
      );
    },
  });
}

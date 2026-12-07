import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useCommits(
  subdomain: string,
  params: MaybeRefOrGetter<{ cursor?: string; limit?: number }> = {},
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listCommits"][200], TanstackError>({
    queryKey: ["dev-site", "commits", params],
    queryFn: () => {
      const p = toValue(params);
      return handleClientMethod(
        client.GET("/api/commits", {
          params: {
            query: {
              cursor: p.cursor,
              limit: p.limit,
            },
          },
        }),
      );
    },
  });
}

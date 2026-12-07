import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useRepoFile(
  subdomain: string,
  params: MaybeRefOrGetter<{ ref: string; path: string }>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getRepoFile"][200], TanstackError>({
    queryKey: ["dev-site", "repo-file", params],
    enabled: () => {
      const p = toValue(params);
      return Boolean(p.ref && p.path);
    },
    queryFn: () => {
      const p = toValue(params);
      return handleClientMethod(
        client.GET("/api/repo/file", {
          params: {
            query: {
              ref: p.ref,
              path: p.path,
            },
          },
        }),
      );
    },
  });
}

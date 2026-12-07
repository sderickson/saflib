import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useRepoFiles(
  subdomain: string,
  params: MaybeRefOrGetter<{
    ref: string;
    prefix?: string;
    ext?: string | string[];
    content?: boolean;
  }>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listRepoFiles"][200], TanstackError>({
    queryKey: ["dev-site", "repo-files", params],
    enabled: () => {
      const p = toValue(params);
      if (!p.ref) return false;
      if (p.content) return Boolean(p.prefix);
      return true;
    },
    queryFn: () => {
      const p = toValue(params);
      const ext = p.ext ? (Array.isArray(p.ext) ? p.ext : [p.ext]) : undefined;
      return handleClientMethod(
        client.GET("/api/repo/files", {
          params: {
            query: {
              ref: p.ref,
              prefix: p.prefix,
              ext,
              content: p.content || undefined,
            },
          },
        }),
      );
    },
  });
}

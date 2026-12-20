import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/** The diff from `base` to `head` under `prefix`, or only what `commits` did to the file there. */
export function useRepoDiff(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  prefix: MaybeRefOrGetter<string | undefined>,
  repo: MaybeRefOrGetter<string | null | undefined> = null,
  commits: MaybeRefOrGetter<string[] | undefined> = undefined,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getRepoDiff"][200], TanstackError>({
    queryKey: ["dev-site", "repo-diff", base, head, prefix, repo, commits],
    enabled: () => Boolean(toValue(base) && toValue(head)),
    queryFn: () => {
      const p = toValue(prefix)?.replace(/^\/+/, "").replace(/\/+$/, "");
      return handleClientMethod(
        client.GET("/api/repo/diff", {
          params: {
            query: {
              base: toValue(base),
              head: toValue(head),
              prefix: p || undefined,
              commits: toValue(commits)?.join(",") || undefined,
              ...repoParam(repo),
            },
          },
        }),
      );
    },
  });
}

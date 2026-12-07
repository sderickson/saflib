import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useCommitPackage(
  subdomain: string,
  hash: MaybeRefOrGetter<string>,
  package_name: MaybeRefOrGetter<string>,
  options: { allowMissing?: MaybeRefOrGetter<boolean> } = {},
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<
    DevSiteResponseBody["getCommitPackage"][200] | null,
    TanstackError
  >({
    queryKey: ["dev-site", "commit-package", hash, package_name],
    enabled: () => Boolean(toValue(hash) && toValue(package_name)),
    queryFn: async () => {
      try {
        return await handleClientMethod(
          client.GET("/api/commits/{hash}/packages/{package_name}", {
            params: {
              path: {
                hash: toValue(hash),
                package_name: toValue(package_name),
              },
            },
          }),
        );
      } catch (err) {
        if (
          toValue(options.allowMissing) &&
          err instanceof TanstackError &&
          err.status === 404
        ) {
          return null;
        }
        throw err;
      }
    },
  });
}

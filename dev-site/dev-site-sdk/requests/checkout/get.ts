import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export function useCheckout(
  subdomain: string,
  compare_ref: MaybeRefOrGetter<string | undefined> = undefined,
  /** Report on this commit instead of HEAD (a run's `completion_hash`). */
  head_ref: MaybeRefOrGetter<string | undefined> = undefined,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getCheckout"][200], TanstackError>({
    queryKey: ["dev-site", "checkout", compare_ref, head_ref],
    queryFn: () => {
      const ref = toValue(compare_ref);
      const head = toValue(head_ref);
      return handleClientMethod(
        client.GET("/api/checkout", {
          params: {
            query: {
              ...(ref ? { compare_ref: ref } : {}),
              ...(head ? { head_ref: head } : {}),
            },
          },
        }),
      );
    },
  });
}

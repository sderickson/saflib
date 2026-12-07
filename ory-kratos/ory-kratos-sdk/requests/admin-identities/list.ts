import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useInfiniteQuery, useQueryClient, type InfiniteData } from "@tanstack/vue-query";
import type { KratosAdminResponseBody } from "@saflib/ory-kratos-spec";
import { handleClientMethod, TanstackError } from "@saflib/sdk";
import { getClient, identityKey } from "#internal/admin-client.ts";

type ListPage = KratosAdminResponseBody["listIdentitiesAdmin"][200];

/** Identities matching a search, a page at a time. Primes each one's lookup cache. */
export function useListIdentities(q: MaybeRefOrGetter<string>) {
  const queryClient = useQueryClient();
  return useInfiniteQuery<ListPage, TanstackError, InfiniteData<ListPage, string | undefined>, readonly unknown[], string | undefined>({
    queryKey: computed(() => ["identities", "list", toValue(q)] as const),
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) => {
      const search = toValue(q).trim();
      const page = await handleClientMethod(
        getClient().GET("/admin/identities", {
          params: {
            query: {
              limit: 50,
              ...(search ? { q: search } : {}),
              ...(pageParam ? { cursor: pageParam } : {}),
            },
          },
        }),
      );
      // UserRefs in the list then render without their own lookups.
      for (const record of page.identities) {
        queryClient.setQueryData(identityKey(record.id), record);
      }
      return page;
    },
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}

import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { KratosAdminResponseBody } from "@saflib/ory-kratos-spec";
import { handleClientMethod, TanstackError } from "@saflib/sdk";
import { getClient } from "#internal/admin-client.ts";

/** One identity's full record (for an admin's detail view); idle while there's no id. */
export function useGetIdentityAdmin(id: MaybeRefOrGetter<string | null | undefined>) {
  const resolved = computed(() => toValue(id) ?? "");
  return useQuery<KratosAdminResponseBody["getIdentityAdmin"][200], TanstackError>({
    queryKey: ["identities", "get", resolved],
    enabled: computed(() => resolved.value.length > 0),
    queryFn: () => handleClientMethod(getClient().GET("/admin/identities/{id}", { params: { path: { id: resolved.value } } })),
  });
}

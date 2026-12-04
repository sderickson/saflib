import { computed, type Ref } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { handleClientMethod, type TanstackError } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

export function sentEmailsQueryOptions(userEmail: Ref<string>) {
  return {
    queryKey: computed(() => ["sent-emails", userEmail.value || "all"]),
    queryFn: async () => {
      const client = getClient();
      const q = userEmail.value.trim();
      return handleClientMethod(
        client.GET("/email/sent", {
          params: { query: { user_email: q || undefined } },
        }),
      );
    },
  };
}

export function useSentEmailsQuery(userEmail: Ref<string>) {
  return useQuery<Awaited<ReturnType<ReturnType<typeof sentEmailsQueryOptions>["queryFn"]>>, TanstackError>(
    sentEmailsQueryOptions(userEmail),
  );
}

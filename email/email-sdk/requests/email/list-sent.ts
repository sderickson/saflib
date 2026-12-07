import { computed, type Ref } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { EmailResponseBody } from "@saflib/email-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/**
 * Query options for the emails the service has sent (to `userEmail` when it's
 * set, else all), for callers that add their own (e.g. `enabled`).
 */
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

/** The emails the service has sent: to `userEmail` when it's set, else all. */
export function useSentEmailsQuery(userEmail: Ref<string>) {
  return useQuery<EmailResponseBody["listSentEmails"][200], TanstackError>(sentEmailsQueryOptions(userEmail));
}

import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Bring back an agent job deleted in the last day. */
export function useRestoreAgentJob(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["restoreAgentJob"][200], TanstackError, { id: string }>({
    mutationFn: ({ id }) => ask(client.PUT("/api/agent-jobs/{id}/restore", { params: { path: { id } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] });
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-job"] });
    },
  });
}

import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Stop an agent job, and the turn it's in. */
export function useStopAgentJob(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["stopAgentJob"][200], TanstackError, { id: string }>({
    mutationFn: ({ id }) => ask(client.PUT("/api/agent-jobs/{id}/stop", { params: { path: { id } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] });
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-job"] });
    },
  });
}

import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Run the product from an agent job's clone. */
export function useRunAgentJob(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["runAgentJob"][200], TanstackError, { id: string; stack: string }>({
    mutationFn: ({ id, stack }) =>
      ask(client.PUT("/api/agent-jobs/{id}/run", { params: { path: { id } }, body: { stack } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] });
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-job"] });
    },
  });
}

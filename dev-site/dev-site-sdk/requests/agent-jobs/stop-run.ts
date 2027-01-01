import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Stop an agent job's product. */
export function useStopAgentJobRun(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["stopAgentJobRun"][200], TanstackError, { id: string }>({
    mutationFn: ({ id }) => ask(client.DELETE("/api/agent-jobs/{id}/run", { params: { path: { id } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] });
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-job"] });
    },
  });
}

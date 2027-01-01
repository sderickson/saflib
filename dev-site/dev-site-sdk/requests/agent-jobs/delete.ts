import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Delete an agent job. Fails with a 409 when that would lose work and `force` isn't set. */
export function useDeleteAgentJob(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<undefined, TanstackError, { id: string; force?: boolean }>({
    mutationFn: ({ id, force }) =>
      ask(client.DELETE("/api/agent-jobs/{id}", { params: { path: { id }, query: { force } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] });
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-job"] });
    },
  });
}

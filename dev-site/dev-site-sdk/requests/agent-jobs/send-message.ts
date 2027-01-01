import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Send an agent job its next message. */
export function useSendAgentJobMessage(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["sendAgentJobMessage"][200], TanstackError, { id: string } & DevSiteRequestBody["sendAgentJobMessage"]>({
    mutationFn: ({ id, message }) =>
      ask(client.POST("/api/agent-jobs/{id}/messages", { params: { path: { id } }, body: { message } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] });
      await queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-job"] });
    },
  });
}

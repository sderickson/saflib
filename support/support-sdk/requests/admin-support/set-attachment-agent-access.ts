import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** Let agents download an attachment through the ops API, or stop them; refreshes the ticket. */
export function useSetSupportAttachmentAgentAccessAdmin() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["setSupportAttachmentAgentAccessAdmin"][200],
    TanstackError,
    { id: string; attachmentId: string } & SupportRequestBody["setSupportAttachmentAgentAccessAdmin"]
  >({
    mutationFn: ({ id, attachmentId, ...body }) =>
      handleClientMethod(
        client.PUT("/admin/support/tickets/{id}/attachments/{attachmentId}/agent-access", {
          params: { path: { id, attachmentId } },
          body,
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminSupportKeys.all }),
  });
}

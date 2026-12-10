import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/** Which message to attach to, and the files (images or PDFs). */
export interface AttachSupportFilesParams {
  ticketId: string;
  messageId: string;
  files: File[];
}

/**
 * Attach files to a message the user just wrote (file or reply first, then
 * attach to the message it returns), then refresh their tickets.
 */
export function useAttachSupportFiles() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<SupportResponseBody["attachSupportFiles"][201], TanstackError, AttachSupportFilesParams>({
    mutationFn: ({ ticketId, messageId, files }) => {
      const formData = new FormData();
      for (const file of files) formData.append("files", file);
      return handleClientMethod(
        client.POST("/support/tickets/{id}/messages/{messageId}/attachments", {
          params: { path: { id: ticketId, messageId } },
          // openapi-fetch sends FormData as-is; the generated type describes the parts.
          body: formData as never,
        }),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supportKeys.all }),
  });
}

import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** Add a staff note, then refresh. */
export function useAddSupportNoteAdmin() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["addSupportNoteAdmin"][201],
    TanstackError,
    { id: string } & SupportRequestBody["addSupportNoteAdmin"]
  >({
    mutationFn: ({ id, ...body }) =>
      handleClientMethod(client.POST("/admin/support/tickets/{id}/notes", { params: { path: { id } }, body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminSupportKeys.all }),
  });
}

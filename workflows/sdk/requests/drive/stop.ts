import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";
import { DRIVE_QUERY_KEY } from "#internal/drive.ts";

export function useStopWorkflowDriveMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<WorkflowsResponseBody["stopWorkflowDrive"][200], TanstackError, void>({
    mutationFn: () => handleClientMethod(client.POST("/api/drive/stop")),
    onSuccess: (data) => {
      queryClient.setQueryData(DRIVE_QUERY_KEY, data);
    },
  });
}

import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsRequestBody, WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";
import { DRIVE_QUERY_KEY } from "#internal/drive.ts";

export type DriveMode = WorkflowsRequestBody["driveWorkflowRun"]["mode"];

export interface DriveWorkflowRunVariables {
  runId: string;
  mode: DriveMode;
  revert?: boolean;
  skip?: boolean;
  extraPrompt?: string;
}

export function useDriveWorkflowRunMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<
    WorkflowsResponseBody["driveWorkflowRun"][202],
    TanstackError,
    DriveWorkflowRunVariables
  >({
    mutationFn: ({ runId, ...body }) =>
      handleClientMethod(
        client.POST("/api/runs/{runId}/drive", { params: { path: { runId } }, body }),
      ),
    onSuccess: (data, { runId }) => {
      queryClient.setQueryData(DRIVE_QUERY_KEY, data);
      // The server marks the run advancing as the drive starts.
      queryClient.invalidateQueries({ queryKey: ["workflows", "run", runId] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "workflow-runs"] });
    },
  });
}

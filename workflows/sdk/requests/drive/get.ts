import { useQuery } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";
import { DRIVE_QUERY_KEY, drivePolling } from "#internal/drive.ts";

export type WorkflowDrive = NonNullable<WorkflowsResponseBody["getWorkflowDrive"][200]["drive"]>;

/** The server's run driver (see workflows-http's `RunDriver`). */
export function useWorkflowDriveQuery() {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["getWorkflowDrive"][200], TanstackError>({
    queryKey: DRIVE_QUERY_KEY,
    queryFn: () => handleClientMethod(client.GET("/api/drive")),
    refetchInterval: (query) =>
      query.state.data?.drive?.active ? drivePolling.activeMs : drivePolling.idleMs,
  });
}

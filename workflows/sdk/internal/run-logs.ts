import type { InfiniteData, QueryClient } from "@tanstack/vue-query";
import { handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "./client.ts";
import type { LogPageParam, WorkflowLogEntry, WorkflowRunLogsPage } from "../requests/runs/logs.ts";

/** Live tip only — sidebar anchors (a step or a message) use a fourth query-key segment. */
function isLiveRunLogsQueryKey(key: readonly unknown[]): boolean {
  return key.length === 3 && key[0] === "workflows" && key[1] === "run-logs";
}

/**
 * Pull rows newer than the current tip and prepend them onto page 0.
 * Prefer this over `invalidateQueries` once older pages are loaded —
 * a full refetch of page 0 with a sliding window would leave a gap
 * between the new tip and the still-cached older pages.
 */
export async function prependNewerRunLogs(
  queryClient: QueryClient,
  runId: string,
): Promise<void> {
  const prefix = ["workflows", "run-logs", runId] as const;
  const matches = queryClient.getQueriesData<
    InfiniteData<WorkflowRunLogsPage, LogPageParam>
  >({ queryKey: prefix });
  if (matches.length === 0) {
    await queryClient.invalidateQueries({ queryKey: prefix });
    return;
  }
  const client = createWorkflowsClient();
  for (const [key, existing] of matches) {
    if (!isLiveRunLogsQueryKey(key)) continue;
    const first = existing?.pages[0];
    // A sidebar jump leaves a gap above the loaded window. Filling it
    // belongs to scroll-down (`contiguous`), not this tip merge.
    if (!first || first.has_more_newer) continue;
    const tip = first.logs[0]?.seq;
    if (tip === undefined) {
      await queryClient.invalidateQueries({ queryKey: key });
      continue;
    }
    const fresh = await handleClientMethod(
      client.GET("/api/runs/{runId}/logs", {
        params: { path: { runId }, query: { after_seq: tip, limit: 200 } },
      }),
    );
    if (fresh.logs.length === 0) continue;
    queryClient.setQueryData<InfiniteData<WorkflowRunLogsPage, LogPageParam>>(key, (old) => {
      if (!old?.pages.length) return old;
      const seen = new Set(old.pages.flatMap((p) => p.logs.map((l) => l.id)));
      const additions = fresh.logs.filter((l: WorkflowLogEntry) => !seen.has(l.id));
      if (additions.length === 0) return old;
      const pages = old.pages.map((p, i) =>
        i === 0 ? { ...p, logs: [...additions, ...p.logs] } : p,
      );
      return { ...old, pages };
    });
  }
}

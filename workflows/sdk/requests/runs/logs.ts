import { useInfiniteQuery } from "@tanstack/vue-query";
import type { InfiniteData, UseInfiniteQueryReturnType } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { computed, toValue } from "vue";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export type WorkflowRunLogsPage = WorkflowsResponseBody["listWorkflowRunLogs"][200];
export type WorkflowLogEntry = WorkflowRunLogsPage["logs"][number];

const RUN_LOGS_PAGE_SIZE = 100;

/**
 * API pages are newest-first; reverse each page then reverse page order so
 * the UI can render chronologically (oldest → newest, top → bottom).
 */
export function flattenRunLogPages(
  pages: WorkflowRunLogsPage[] | undefined,
): WorkflowLogEntry[] {
  if (!pages?.length) return [];
  return [...pages].reverse().flatMap((p) => [...p.logs].reverse());
}

/** Where an anchored (non-live) logs window starts: a step's first row, or a specific row. */
export type LogAnchor = { step: number } | { seq: number };

/** Cursor for one logs page. `undefined` is the live tip, or the anchor when one is selected. */
export type LogPageParam =
  | undefined
  | { before_seq: number }
  | { after_seq: number; contiguous: true };

/** A run's logs, a page at a time (see {@link useWorkflowRunLogsQuery}). */
export type WorkflowRunLogsQuery = UseInfiniteQueryReturnType<
  InfiniteData<WorkflowRunLogsPage, LogPageParam>,
  TanstackError
>;

/**
 * A run's logs, newest page first: the live tip, or the window starting at
 * `anchor`. Older pages load with `fetchNextPage`, newer ones (after a jump)
 * with `fetchPreviousPage`.
 */
export function useWorkflowRunLogsQuery(
  runId: MaybeRefOrGetter<string | undefined>,
  /** When set, the first page is the window starting at this anchor instead of the live tip. */
  anchor: MaybeRefOrGetter<LogAnchor | undefined> = undefined,
): WorkflowRunLogsQuery {
  const client = createWorkflowsClient();
  return useInfiniteQuery<
    WorkflowRunLogsPage,
    TanstackError,
    InfiniteData<WorkflowRunLogsPage, LogPageParam>,
    readonly unknown[],
    LogPageParam
  >({
    queryKey: computed(() => {
      const id = toValue(runId);
      const a = toValue(anchor);
      if (!a) return ["workflows", "run-logs", id];
      return ["workflows", "run-logs", id, "step" in a ? `step:${a.step}` : `seq:${a.seq}`];
    }),
    enabled: () => Boolean(toValue(runId)),
    initialPageParam: undefined as LogPageParam,
    queryFn: ({ pageParam }) => {
      const a = pageParam === undefined ? toValue(anchor) : undefined;
      return handleClientMethod(
        client.GET("/api/runs/{runId}/logs", {
          params: {
            path: { runId: toValue(runId)! },
            query: {
              limit: RUN_LOGS_PAGE_SIZE,
              ...(pageParam && "before_seq" in pageParam
                ? { before_seq: pageParam.before_seq }
                : {}),
              ...(pageParam && "after_seq" in pageParam
                ? { after_seq: pageParam.after_seq, contiguous: true }
                : {}),
              ...(a && "step" in a ? { step_index: a.step } : {}),
              ...(a && "seq" in a ? { anchor_seq: a.seq } : {}),
            },
          },
        }),
      );
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.has_more || lastPage.logs.length === 0) return undefined;
      // Newest-first page → last row is the oldest cursor for the next older page.
      return { before_seq: lastPage.logs[lastPage.logs.length - 1]!.seq };
    },
    getPreviousPageParam: (firstPage) => {
      if (!firstPage.has_more_newer || firstPage.logs.length === 0) return undefined;
      return { after_seq: firstPage.logs[0]!.seq, contiguous: true as const };
    },
  });
}

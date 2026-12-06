import { useMutation } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

export interface PreviewWorkflowRunDiffVariables {
  runId: string;
  /** Other run ids, earliest first — see `previewRunDiff`'s doc comment (dev-site-http). */
  baseRunIds?: string[];
}

/**
 * Computes what the run's workflow would change, as a diff against the
 * repo's current commit (or, via `baseRunIds`, chained onto other runs'
 * own hypothetical results) — see `preview-diff.ts` (dev-site-http). A
 * mutation, not a query: triggered on demand (a button click), and each
 * call does real (if cheap, dangling-object) git work server-side, so it
 * shouldn't run automatically or get silently refetched.
 */
export function usePreviewWorkflowRunDiffMutation() {
  const client = createDevSiteClient("");
  return useMutation<
    DevSiteResponseBody["previewWorkflowRunDiff"][200],
    TanstackError,
    PreviewWorkflowRunDiffVariables
  >({
    mutationFn: ({ runId, baseRunIds }) =>
      handleClientMethod(
        client.GET("/api/workflow-runs/{runId}/preview-diff", {
          params: {
            path: { runId },
            query: baseRunIds?.length ? { baseRunId: baseRunIds } : undefined,
          },
        }),
      ),
  });
}

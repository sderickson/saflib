import { handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Where a run's signals have landed so far. */
export async function getOpsDiagnosticRun(runId: string, since: string) {
  return handleClientMethod(
    getClient().GET("/ops/diagnostics/runs/{run_id}", {
      params: { path: { run_id: runId }, query: { since } },
    }),
  );
}

import { getClient } from "#internal/client.ts";

/** Fire one server probe. The server-500 probe's 500 is its signal, not a failure. */
export async function runOpsDiagnosticProbe(runId: string, probeId: string): Promise<void> {
  const { response } = await getClient().POST("/ops/diagnostics/runs/{run_id}/probes/{probe_id}", {
    params: { path: { run_id: runId, probe_id: probeId } },
    body: {},
  });
  if (!response.ok && !(probeId === "server-500" && response.status === 500)) {
    throw new Error(`Probe ${probeId} answered ${response.status}`);
  }
}

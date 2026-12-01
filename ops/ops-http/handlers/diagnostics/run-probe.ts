import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { diagTag } from "../../diagnostics/probes.ts";
import { RUN_ID, probes } from "./_helpers.ts";

export const runOpsDiagnosticProbeHandler = createHandler(async (req, res) => {
  const runId = String(req.params.run_id);
  if (!RUN_ID.test(runId)) throw createError(400, "Invalid run id");
  const probe = probes().find((p) => p.id === req.params.probe_id);
  if (!probe) throw createError(404, "No such probe");
  if (probe.side !== "server" || !probe.run) throw createError(409, "This probe runs in the browser");
  const skip = await probe.skipReason?.();
  if (skip) throw createError(409, skip);
  const startedAt = new Date();
  // The server-500 probe throws here on purpose; the error middleware turns
  // that into its issue.
  const ref = await probe.run({ runId, tag: diagTag(runId, probe.id) });
  if (ref) opsServiceStorage.getStore()!.diagnostics!.registry.remember(runId, probe.id, ref);
  res.status(202).json({ started_at: startedAt.toISOString() } satisfies OpsResponseBody["runOpsDiagnosticProbe"][202]);
});

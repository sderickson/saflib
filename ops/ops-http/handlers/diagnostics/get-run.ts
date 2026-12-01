import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { queryDate } from "../_helpers.ts";
import { RUN_ID, probes } from "./_helpers.ts";

export const getOpsDiagnosticRunHandler = createHandler(async (req, res) => {
  const runId = String(req.params.run_id);
  if (!RUN_ID.test(runId)) throw createError(400, "Invalid run id");
  const since = queryDate(req.query.since);
  if (!since) throw createError(400, "since is required");
  const { registry } = opsServiceStorage.getStore()!.diagnostics!;
  const results = await Promise.all(
    probes().map(async (p) => {
      let found = null;
      try {
        found = await p.find({ runId, since, remembered: registry.recall(runId, p.id) });
      } catch {
        // A destination that can't be read just hasn't shown the signal.
      }
      return { probe_id: p.id, landed_at: found?.at.toISOString() ?? null, ref: found?.ref ?? null };
    }),
  );
  res.status(200).json({ results } satisfies OpsResponseBody["getOpsDiagnosticRun"][200]);
});

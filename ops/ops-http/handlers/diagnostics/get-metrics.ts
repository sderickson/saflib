import client from "@prometheus-io/client";
import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { metricsSummary } from "../../metrics/metrics-summary.ts";

export const getOpsDiagnosticMetricsHandler = createHandler(async (req, res) => {
  const startedAt = new Date(Date.now() - process.uptime() * 1000);
  const response: OpsResponseBody["getOpsDiagnosticMetrics"][200] = {
    started_at: startedAt.toISOString(),
    metrics: await metricsSummary(),
    raw: req.query.raw === "1" ? await client.register.metrics() : null,
  };
  res.status(200).json(response);
});

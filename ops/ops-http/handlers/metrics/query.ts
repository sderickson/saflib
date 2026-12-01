import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { promGet, toUnixSeconds } from "../../metrics/prometheus.ts";
import { queryDate } from "../_helpers.ts";
import { mapQueryData, metricsConfig } from "./_helpers.ts";

export const queryOpsMetricsHandler = createHandler(async function (req, res) {
  const config = metricsConfig();
  const params = new URLSearchParams({ query: String(req.query.query) });
  const time = queryDate(req.query.time);
  if (time) params.set("time", toUnixSeconds(time));
  const data = await promGet(config, "/api/v1/query", params);
  const response: OpsResponseBody["queryOpsMetrics"][200] = { metrics: mapQueryData(data) };
  res.status(200).json(response);
});

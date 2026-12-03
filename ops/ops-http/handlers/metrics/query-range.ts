import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { promGet, toUnixSeconds, validateRange } from "../../metrics/prometheus.ts";
import { widenRangeSelectors } from "../../metrics/rate-window.ts";
import { queryDate } from "../_helpers.ts";
import { mapQueryData, metricsConfig } from "./_helpers.ts";

export const queryOpsMetricsRangeHandler = createHandler(async function (req, res) {
  const config = metricsConfig();
  const start = queryDate(req.query.start)!;
  const end = queryDate(req.query.end)!;
  const step = req.query.step === undefined ? 300 : Number(req.query.step);
  validateRange(start.getTime() / 1000, end.getTime() / 1000, step);
  const params = new URLSearchParams({
    query: widenRangeSelectors(String(req.query.query), step),
    start: toUnixSeconds(start),
    end: toUnixSeconds(end),
    step: String(step),
  });
  const data = await promGet(config, "/api/v1/query_range", params);
  const response: OpsResponseBody["queryOpsMetricsRange"][200] = { metrics: mapQueryData(data) };
  res.status(200).json(response);
});

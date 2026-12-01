import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import {
  enforceSeriesCap,
  METRICS_LIMITS,
  promGet,
  toUnixSeconds,
} from "../../metrics/prometheus.ts";
import { queryDate } from "../_helpers.ts";
import { matchList, metricsConfig } from "./_helpers.ts";

export const listOpsMetricsSeriesHandler = createHandler(async function (req, res) {
  const config = metricsConfig();
  const matches = matchList(req.query.match);
  if (matches.length === 0) throw createError(400, "At least one match selector is required");
  const end = queryDate(req.query.end) ?? new Date();
  const start = queryDate(req.query.start) ?? new Date(end.getTime() - 3600_000);
  const params = new URLSearchParams({
    start: toUnixSeconds(start),
    end: toUnixSeconds(end),
    limit: String(METRICS_LIMITS.maxSeries + 1),
  });
  for (const m of matches) params.append("match[]", m);
  const data = (await promGet(config, "/api/v1/series", params)) as Record<string, string>[];
  enforceSeriesCap(data.length);
  const response: OpsResponseBody["listOpsMetricsSeries"][200] = { series: data };
  res.status(200).json(response);
});

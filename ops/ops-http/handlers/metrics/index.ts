import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as queryOpsMetricsSpec } from "@saflib/ops-spec/operations/queryOpsMetrics";
import { queryOpsMetricsHandler } from "./query.ts";
import { operationJsonSpec as queryOpsMetricsRangeSpec } from "@saflib/ops-spec/operations/queryOpsMetricsRange";
import { queryOpsMetricsRangeHandler } from "./query-range.ts";
import { operationJsonSpec as listOpsMetricsSeriesSpec } from "@saflib/ops-spec/operations/listOpsMetricsSeries";
import { listOpsMetricsSeriesHandler } from "./list-series.ts";
// END WORKFLOW AREA

/** Ops routes for the metrics query proxy. Each operation is mounted from its own spec. */
export function createMetricsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, queryOpsMetricsSpec, queryOpsMetricsHandler);
  registerRoute(router, queryOpsMetricsRangeSpec, queryOpsMetricsRangeHandler);
  registerRoute(router, listOpsMetricsSeriesSpec, listOpsMetricsSeriesHandler);
  // END WORKFLOW AREA

  return router;
}

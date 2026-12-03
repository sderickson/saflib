import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getMetricsSnapshotOperationJsonSpec } from "@saflib/node-metrics-spec/operations/getMetricsSnapshot";
import { createGetMetricsSnapshotHandler } from "./snapshot.ts";
// END WORKFLOW AREA

/**
 * Development-only route that returns parsed in-process Prometheus metrics
 * (Prometheus/Grafana in production).
 */
export function createMetricsGroupRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/admin/metrics/snapshot",
    ...createOperationScopedMiddleware(getMetricsSnapshotOperationJsonSpec),
    createGetMetricsSnapshotHandler(),
  );
  // END WORKFLOW AREA

  return router;
}

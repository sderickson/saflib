import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsDiagnosticsSpec } from "@saflib/ops-spec/operations/listOpsDiagnostics";
import { listOpsDiagnosticsHandler } from "./list.ts";
import { operationJsonSpec as getOpsDiagnosticRunSpec } from "@saflib/ops-spec/operations/getOpsDiagnosticRun";
import { getOpsDiagnosticRunHandler } from "./get-run.ts";
import { operationJsonSpec as runOpsDiagnosticProbeSpec } from "@saflib/ops-spec/operations/runOpsDiagnosticProbe";
import { runOpsDiagnosticProbeHandler } from "./run-probe.ts";
import { operationJsonSpec as getOpsDiagnosticMetricsSpec } from "@saflib/ops-spec/operations/getOpsDiagnosticMetrics";
import { getOpsDiagnosticMetricsHandler } from "./get-metrics.ts";
import { operationJsonSpec as clearOpsDiagnosticsSpec } from "@saflib/ops-spec/operations/clearOpsDiagnostics";
import { clearOpsDiagnosticsHandler } from "./clear.ts";
// END WORKFLOW AREA

/** Ops routes for observability self-tests. Each operation is mounted from its own spec. */
export function createDiagnosticsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsDiagnosticsSpec, listOpsDiagnosticsHandler);
  registerRoute(router, getOpsDiagnosticRunSpec, getOpsDiagnosticRunHandler);
  registerRoute(router, runOpsDiagnosticProbeSpec, runOpsDiagnosticProbeHandler);
  registerRoute(router, getOpsDiagnosticMetricsSpec, getOpsDiagnosticMetricsHandler);
  registerRoute(router, clearOpsDiagnosticsSpec, clearOpsDiagnosticsHandler);
  // END WORKFLOW AREA

  return router;
}

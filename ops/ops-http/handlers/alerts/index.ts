import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsAlertsSpec } from "@saflib/ops-spec/operations/listOpsAlerts";
import { listOpsAlertsHandler } from "./list.ts";
import { operationJsonSpec as receiveOpsAlertsSpec } from "@saflib/ops-spec/operations/receiveOpsAlerts";
import { receiveOpsAlertsHandler } from "./receive.ts";
import { operationJsonSpec as ackOpsAlertSpec } from "@saflib/ops-spec/operations/ackOpsAlert";
import { ackOpsAlertHandler } from "./ack.ts";
import { operationJsonSpec as resolveOpsAlertSpec } from "@saflib/ops-spec/operations/resolveOpsAlert";
import { resolveOpsAlertHandler } from "./resolve.ts";
// END WORKFLOW AREA

/** Ops routes for Alertmanager alerts. Each operation is mounted from its own spec. */
export function createAlertsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsAlertsSpec, listOpsAlertsHandler);
  registerRoute(router, receiveOpsAlertsSpec, receiveOpsAlertsHandler);
  registerRoute(router, ackOpsAlertSpec, ackOpsAlertHandler);
  registerRoute(router, resolveOpsAlertSpec, resolveOpsAlertHandler);
  // END WORKFLOW AREA

  return router;
}

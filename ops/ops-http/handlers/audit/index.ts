import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsAuditEventsSpec } from "@saflib/ops-spec/operations/listOpsAuditEvents";
import { listOpsAuditEventsHandler } from "./list.ts";
// END WORKFLOW AREA

/** Ops routes for the audit log. Each operation is mounted from its own spec. */
export function createAuditRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsAuditEventsSpec, listOpsAuditEventsHandler);
  // END WORKFLOW AREA

  return router;
}

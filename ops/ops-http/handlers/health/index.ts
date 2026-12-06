import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getOpsHealthSpec } from "@saflib/ops-spec/operations/getOpsHealth";
import { getOpsHealthHandler } from "./get.ts";
// END WORKFLOW AREA

/** Ops routes for health checks. Each operation is mounted from its own spec. */
export function createHealthRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, getOpsHealthSpec, getOpsHealthHandler);
  // END WORKFLOW AREA

  return router;
}

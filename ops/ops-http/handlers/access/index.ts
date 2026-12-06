import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getOpsAccessSpec } from "@saflib/ops-spec/operations/getOpsAccess";
import { getOpsAccessHandler } from "./get.ts";
// END WORKFLOW AREA

/** Ops routes for what the calling token or admin may do. Each operation is mounted from its own spec. */
export function createAccessRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, getOpsAccessSpec, getOpsAccessHandler);
  // END WORKFLOW AREA

  return router;
}

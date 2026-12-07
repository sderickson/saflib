import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsDeploysSpec } from "@saflib/ops-spec/operations/listOpsDeploys";
import { listOpsDeploysHandler } from "./list.ts";
// END WORKFLOW AREA

/** Ops routes for deploys and restarts. Each operation is mounted from its own spec. */
export function createDeploysRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsDeploysSpec, listOpsDeploysHandler);
  // END WORKFLOW AREA

  return router;
}

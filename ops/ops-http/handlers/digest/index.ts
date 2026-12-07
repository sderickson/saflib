import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getOpsDigestSpec } from "@saflib/ops-spec/operations/getOpsDigest";
import { getOpsDigestHandler } from "./get.ts";
// END WORKFLOW AREA

/** Ops routes for the Overview digest. Each operation is mounted from its own spec. */
export function createDigestRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, getOpsDigestSpec, getOpsDigestHandler);
  // END WORKFLOW AREA

  return router;
}

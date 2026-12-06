import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getOpsDependenciesSpec } from "@saflib/ops-spec/operations/getOpsDependencies";
import { getOpsDependenciesHandler } from "./get.ts";
// END WORKFLOW AREA

/** Ops routes for the dependency report. Each operation is mounted from its own spec. */
export function createDependenciesRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, getOpsDependenciesSpec, getOpsDependenciesHandler);
  // END WORKFLOW AREA

  return router;
}

import express, { type IRouter } from "express";
import { makeRegisterRoute } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as raiseTestErrorMaintenanceOperationJsonSpec } from "@saflib/errors-spec/operations/raiseTestErrorMaintenance";
import { raiseTestErrorMaintenanceHandler } from "./raise-test-error.ts";
// END WORKFLOW AREA

const registerRoute = makeRegisterRoute({});

/** `POST /maintenance/raise-test-error`: the jobs chain probe (`background`). */
export function createMaintenanceRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, raiseTestErrorMaintenanceOperationJsonSpec, raiseTestErrorMaintenanceHandler);
  // END WORKFLOW AREA

  return router;
}

import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as runSupportAutoCloseMaintenanceOperationJsonSpec } from "@saflib/support-spec/operations/runSupportAutoCloseMaintenance";
import { runSupportAutoCloseMaintenanceHandler } from "./auto-close.ts";
// END WORKFLOW AREA

/** Background support routes under `/maintenance/*`, run by cron. */
export function createSupportMaintenanceRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/maintenance/support-auto-close",
    ...createOperationScopedMiddleware(runSupportAutoCloseMaintenanceOperationJsonSpec),
    runSupportAutoCloseMaintenanceHandler,
  );
  // END WORKFLOW AREA

  return router;
}

import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getWorkflowDriveOperationJsonSpec } from "@saflib/new-workflows-spec/operations/getWorkflowDrive";
import { operationJsonSpec as stopWorkflowDriveOperationJsonSpec } from "@saflib/new-workflows-spec/operations/stopWorkflowDrive";
import { getWorkflowDriveHandler } from "./get.ts";
import { stopWorkflowDriveHandler } from "./stop.ts";
// END WORKFLOW AREA

export function createDriveRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/drive",
    ...createOperationScopedMiddleware(getWorkflowDriveOperationJsonSpec),
    getWorkflowDriveHandler,
  );

  router.post(
    "/drive/stop",
    ...createOperationScopedMiddleware(stopWorkflowDriveOperationJsonSpec),
    stopWorkflowDriveHandler,
  );
  // END WORKFLOW AREA

  return router;
}

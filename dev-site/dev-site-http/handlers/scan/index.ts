import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as executeScanOperationJsonSpec } from "@saflib/dev-site-spec/operations/executeScan";
import { operationJsonSpec as listScanJobsOperationJsonSpec } from "@saflib/dev-site-spec/operations/listScanJobs";
import { executeScanHandler } from "./execute.ts";
import { listScanJobsHandler } from "./list-jobs.ts";
// END WORKFLOW AREA

export function createScanRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/api/scan",
    ...createOperationScopedMiddleware(executeScanOperationJsonSpec),
    executeScanHandler,
  );
  router.get(
    "/api/scan/jobs",
    ...createOperationScopedMiddleware(listScanJobsOperationJsonSpec),
    listScanJobsHandler,
  );
  // END WORKFLOW AREA

  return router;
}

import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listJobsOperationJsonSpec } from "@saflib/jobs-spec/operations/listJobs";
import { listJobsHandler } from "./list.ts";
import { operationJsonSpec as cancelJobsByOriginalRequestOperationJsonSpec } from "@saflib/jobs-spec/operations/cancelJobsByOriginalRequest";
import { cancelJobsByOriginalRequestHandler } from "./cancel-by-original-request.ts";
import { operationJsonSpec as retryJobOperationJsonSpec } from "@saflib/jobs-spec/operations/retryJob";
import { retryJobHandler } from "./retry.ts";
import { operationJsonSpec as cancelJobOperationJsonSpec } from "@saflib/jobs-spec/operations/cancelJob";
import { cancelJobHandler } from "./cancel.ts";
import { operationJsonSpec as getJobOperationJsonSpec } from "@saflib/jobs-spec/operations/getJob";
import { getJobHandler } from "./get.ts";
// END WORKFLOW AREA

/**
 * Site-admin job routes (list, get, retry, cancel). Enqueueing (`create.ts`)
 * is internal: `createJobsApp` mounts it on the jobs service's own app.
 */
export function createJobsAdminRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get("/jobs", ...createOperationScopedMiddleware(listJobsOperationJsonSpec), listJobsHandler);
  router.post(
    "/jobs/cancel-by-original-request",
    ...createOperationScopedMiddleware(cancelJobsByOriginalRequestOperationJsonSpec),
    cancelJobsByOriginalRequestHandler,
  );
  router.post("/jobs/:id/retry", ...createOperationScopedMiddleware(retryJobOperationJsonSpec), retryJobHandler);
  router.post("/jobs/:id/cancel", ...createOperationScopedMiddleware(cancelJobOperationJsonSpec), cancelJobHandler);
  router.get("/jobs/:id", ...createOperationScopedMiddleware(getJobOperationJsonSpec), getJobHandler);
  // END WORKFLOW AREA

  return router;
}

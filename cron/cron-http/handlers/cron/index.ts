import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listCronJobsOperationJsonSpec } from "@saflib/cron-spec/operations/listCronJobs";
import { listCronJobsHandler } from "./list.ts";
import { operationJsonSpec as updateCronJobSettingsOperationJsonSpec } from "@saflib/cron-spec/operations/updateCronJobSettings";
import { updateCronJobSettingsHandler } from "./update-settings.ts";
// END WORKFLOW AREA

/** Site-admin cron routes: list the jobs and change their settings. */
export function createCronJobsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get("/cron/jobs", ...createOperationScopedMiddleware(listCronJobsOperationJsonSpec), listCronJobsHandler);
  router.put(
    "/cron/jobs/settings",
    ...createOperationScopedMiddleware(updateCronJobSettingsOperationJsonSpec),
    updateCronJobSettingsHandler,
  );
  // END WORKFLOW AREA

  return router;
}

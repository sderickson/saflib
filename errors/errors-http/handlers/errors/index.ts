import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";
import { operationJsonSpec as recordReportedErrorOperationJsonSpec } from "@saflib/errors-spec/operations/recordReportedError";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as reportClientErrorOperationJsonSpec } from "@saflib/errors-spec/operations/reportClientError";
import { recordReportedErrorHandler } from "./record.ts";
import { reportClientErrorHandler } from "./report.ts";
// END WORKFLOW AREA

/** `POST /errors/report`: browser errors from signed-in users. */
export function createErrorReportsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/errors/report",
    ...createOperationScopedMiddleware(reportClientErrorOperationJsonSpec),
    reportClientErrorHandler,
  );
  // END WORKFLOW AREA

  return router;
}

/** Development only: `POST /errors/record`, browser error capture (feeds Issues via sinks). */
export function createDevErrorReportsRouter(): IRouter {
  const router = express.Router();
  router.post(
    "/errors/record",
    ...createOperationScopedMiddleware(recordReportedErrorOperationJsonSpec),
    recordReportedErrorHandler,
  );
  return router;
}

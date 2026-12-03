import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";
import { cspReportJsonBody } from "./_helpers.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as postCspViolationReportOperationJsonSpec } from "@saflib/errors-spec/operations/postCspViolationReport";
import { postCspViolationReportHandler } from "./report.ts";
// END WORKFLOW AREA

/** `POST /csp-violations`: browser CSP reports. */
export function createCspViolationsRouter(): IRouter {
  const router = express.Router();
  router.use("/csp-violations", cspReportJsonBody);

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/csp-violations",
    ...createOperationScopedMiddleware(postCspViolationReportOperationJsonSpec),
    postCspViolationReportHandler,
  );
  // END WORKFLOW AREA

  return router;
}

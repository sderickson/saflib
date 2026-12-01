import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as recordProductEventOperationJsonSpec } from "@saflib/analytics-spec/operations/recordProductEvent";
import { recordProductEventHandler } from "./record.ts";
// END WORKFLOW AREA

/** `POST /product-events`: browser product events. */
export function createProductEventsGroupRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/product-events",
    ...createOperationScopedMiddleware(recordProductEventOperationJsonSpec),
    recordProductEventHandler,
  );
  // END WORKFLOW AREA

  return router;
}

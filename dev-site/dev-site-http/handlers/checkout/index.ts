import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as getCheckoutOperationJsonSpec } from "@saflib/dev-site-spec/operations/getCheckout";
import { getCheckoutHandler } from "./get.ts";
// END WORKFLOW AREA

export function createCheckoutRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/api/checkout",
    ...createOperationScopedMiddleware(getCheckoutOperationJsonSpec),
    getCheckoutHandler,
  );
  // END WORKFLOW AREA

  return router;
}

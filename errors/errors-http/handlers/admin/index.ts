import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as postAdminTestErrorOperationJsonSpec } from "@saflib/errors-spec/operations/postAdminTestError";
import { postAdminTestErrorHandler } from "./test-error.ts";
// END WORKFLOW AREA

/** `POST /admin/test-error`: an intentional server error (`session: [site-admin]`). */
export function createAdminRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/admin/test-error",
    ...createOperationScopedMiddleware(postAdminTestErrorOperationJsonSpec),
    postAdminTestErrorHandler,
  );
  // END WORKFLOW AREA

  return router;
}

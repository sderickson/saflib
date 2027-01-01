import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listLandingsOperationJsonSpec } from "@saflib/dev-site-spec/operations/listLandings";
import { listLandingsHandler } from "./list.ts";
import { operationJsonSpec as startLandingOperationJsonSpec } from "@saflib/dev-site-spec/operations/startLanding";
import { startLandingHandler } from "./start.ts";
import { operationJsonSpec as cancelLandingOperationJsonSpec } from "@saflib/dev-site-spec/operations/cancelLanding";
import { cancelLandingHandler } from "./cancel.ts";
import { operationJsonSpec as confirmLandingOperationJsonSpec } from "@saflib/dev-site-spec/operations/confirmLanding";
import { confirmLandingHandler } from "./confirm.ts";
// END WORKFLOW AREA

/** Approved branches on their way into their main branches, landed by the runner on the host. */
export function createLandingsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/api/landings",
    ...createOperationScopedMiddleware(listLandingsOperationJsonSpec),
    listLandingsHandler,
  );
  router.post(
    "/api/landings",
    ...createOperationScopedMiddleware(startLandingOperationJsonSpec),
    startLandingHandler,
  );
  router.put(
    "/api/landings/cancel",
    ...createOperationScopedMiddleware(cancelLandingOperationJsonSpec),
    cancelLandingHandler,
  );
  router.put(
    "/api/landings/confirm",
    ...createOperationScopedMiddleware(confirmLandingOperationJsonSpec),
    confirmLandingHandler,
  );
  // END WORKFLOW AREA

  return router;
}

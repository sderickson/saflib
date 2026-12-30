import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listLandingsOperationJsonSpec } from "@saflib/dev-site-spec/operations/listLandings";
import { listLandingsHandler } from "./list.ts";
import { operationJsonSpec as startLandingOperationJsonSpec } from "@saflib/dev-site-spec/operations/startLanding";
import { startLandingHandler } from "./start.ts";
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
  // END WORKFLOW AREA

  return router;
}

import express, { type IRouter } from "express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { listDevLogsHandler } from "./list.ts";
import { streamDevLogsHandler } from "./stream.ts";
// END WORKFLOW AREA

/**
 * Development-only Winston log viewer:
 * - `GET /dev/logs`: JSON snapshot of the in-memory ring buffer
 * - `GET /dev/logs/stream`: SSE of new (and optionally replayed) log entries
 *
 * No `createOperationScopedMiddleware`: `@saflib/express` re-exports this
 * package's router, so routes here can't use `@saflib/express` (see
 * `handlers/_create-handler.ts`). Both are public GETs.
 */
export function createDevLogsGroupRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get("/dev/logs", listDevLogsHandler);
  router.get("/dev/logs/stream", streamDevLogsHandler);
  // END WORKFLOW AREA

  return router;
}

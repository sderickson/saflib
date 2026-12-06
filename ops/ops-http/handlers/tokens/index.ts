import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as exchangeOpsTokenSpec } from "@saflib/ops-spec/operations/exchangeOpsToken";
import { exchangeOpsTokenHandler } from "./exchange.ts";
import { operationJsonSpec as listOpsTokensSpec } from "@saflib/ops-spec/operations/listOpsTokens";
import { listOpsTokensHandler } from "./list.ts";
import { operationJsonSpec as createOpsTokenSpec } from "@saflib/ops-spec/operations/createOpsToken";
import { createOpsTokenHandler } from "./create.ts";
import { operationJsonSpec as revokeOpsTokenSpec } from "@saflib/ops-spec/operations/revokeOpsToken";
import { revokeOpsTokenHandler } from "./revoke.ts";
// END WORKFLOW AREA

/** Ops routes for ops tokens: exchange, and the site-admin token pages. Each operation is mounted from its own spec. */
export function createTokensRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, exchangeOpsTokenSpec, exchangeOpsTokenHandler);
  registerRoute(router, listOpsTokensSpec, listOpsTokensHandler);
  registerRoute(router, createOpsTokenSpec, createOpsTokenHandler);
  registerRoute(router, revokeOpsTokenSpec, revokeOpsTokenHandler);
  // END WORKFLOW AREA

  return router;
}

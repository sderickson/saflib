import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as createOpsGraphLinkSpec } from "@saflib/ops-spec/operations/createOpsGraphLink";
import { createOpsGraphLinkHandler } from "./create-link.ts";
import { operationJsonSpec as getOpsGraphSvgSpec } from "@saflib/ops-spec/operations/getOpsGraphSvg";
import { getOpsGraphSvgHandler } from "./get-svg.ts";
import { operationJsonSpec as getOpsGraphPngSpec } from "@saflib/ops-spec/operations/getOpsGraphPng";
import { getOpsGraphPngHandler } from "./get-png.ts";
// END WORKFLOW AREA

/** Ops routes for signed graph links and rendered graphs. Each operation is mounted from its own spec. */
export function createGraphsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, createOpsGraphLinkSpec, createOpsGraphLinkHandler);
  registerRoute(router, getOpsGraphSvgSpec, getOpsGraphSvgHandler);
  registerRoute(router, getOpsGraphPngSpec, getOpsGraphPngHandler);
  // END WORKFLOW AREA

  return router;
}

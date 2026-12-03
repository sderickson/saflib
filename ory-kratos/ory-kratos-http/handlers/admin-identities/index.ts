import express, { type IRouter } from "express";
import { makeRegisterRoute } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as lookupIdentitiesAdminSpec } from "@saflib/ory-kratos-spec/operations/lookupIdentitiesAdmin";
import { lookupIdentitiesAdminHandler } from "./lookup.ts";
import { operationJsonSpec as listIdentitiesAdminSpec } from "@saflib/ory-kratos-spec/operations/listIdentitiesAdmin";
import { listIdentitiesAdminHandler } from "./list.ts";
import { operationJsonSpec as getIdentityAdminSpec } from "@saflib/ory-kratos-spec/operations/getIdentityAdmin";
import { getIdentityAdminHandler } from "./get.ts";
// END WORKFLOW AREA

const registerRoute = makeRegisterRoute();

/** Site-admin identity routes (lookup, list and search, one person). */
export function createAdminIdentitiesRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, lookupIdentitiesAdminSpec, lookupIdentitiesAdminHandler);
  registerRoute(router, listIdentitiesAdminSpec, listIdentitiesAdminHandler);
  registerRoute(router, getIdentityAdminSpec, getIdentityAdminHandler);
  // END WORKFLOW AREA

  return router;
}

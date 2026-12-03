import type { Router } from "express";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createCspViolationsRouter } from "./handlers/csp-violations/index.ts";
import { createErrorReportsRouter } from "./handlers/errors/index.ts";
import { createAdminRouter } from "./handlers/admin/index.ts";
import { createMaintenanceRouter } from "./handlers/maintenance/index.ts";
// END WORKFLOW AREA

/** A group router this package mounts (see {@link groupRouterMounts}). */
export type GroupRouterMount = {
  kind: "router";
  createRouter: () => Router;
};

/**
 * Every handler group in this package, in mount order. `express/add-handler`
 * adds new groups inside the workflow areas.
 */
export function groupRouterMounts(): GroupRouterMount[] {
  return [
    // BEGIN WORKFLOW AREA router-mounts FOR express/add-handler
    { kind: "router", createRouter: createCspViolationsRouter },
    { kind: "router", createRouter: createErrorReportsRouter },
    { kind: "router", createRouter: createAdminRouter },
    { kind: "router", createRouter: createMaintenanceRouter },
    // END WORKFLOW AREA
  ];
}

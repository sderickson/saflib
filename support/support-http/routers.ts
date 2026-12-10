import type { Router } from "express";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createSupportTicketsRouter } from "./handlers/support/index.ts";
import { createAdminSupportRouter } from "./handlers/admin-support/index.ts";
import { createSupportMaintenanceRouter } from "./handlers/maintenance/index.ts";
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
    { kind: "router", createRouter: createSupportTicketsRouter },
    { kind: "router", createRouter: createAdminSupportRouter },
    { kind: "router", createRouter: createSupportMaintenanceRouter },
    // END WORKFLOW AREA
  ];
}

import type { Router } from "express";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createAuditLogsGroupRouter } from "./handlers/audit-logs/index.ts";
// END WORKFLOW AREA

/** A group router this package mounts (see {@link groupRouterMounts}). */
export type GroupRouterMount = {
  kind: "router";
  createRouter: () => Router;
};

/**
 * The site-admin handler groups `createAuditLogsRouter` mounts, in order.
 * `express/add-handler` adds new groups inside the workflow areas. (The
 * background maintenance group is mounted by `createAuditMaintenanceRouter`.)
 */
export function groupRouterMounts(): GroupRouterMount[] {
  return [
    // BEGIN WORKFLOW AREA router-mounts FOR express/add-handler
    { kind: "router", createRouter: createAuditLogsGroupRouter },
    // END WORKFLOW AREA
  ];
}

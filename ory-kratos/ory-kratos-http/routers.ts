import type { Router } from "express";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createAdminIdentitiesRouter } from "./handlers/admin-identities/index.ts";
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
    { kind: "router", createRouter: createAdminIdentitiesRouter },
    // END WORKFLOW AREA
  ];
}

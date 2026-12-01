import type { Router } from "express";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createWorkflowsRouter } from "./handlers/workflows/index.ts";
import { createRunsRouter } from "./handlers/runs/index.ts";
import { createPlansRouter } from "./handlers/plans/index.ts";
import { createDriveRouter } from "./handlers/drive/index.ts";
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
    { kind: "router", createRouter: createWorkflowsRouter },
    { kind: "router", createRouter: createRunsRouter },
    { kind: "router", createRouter: createPlansRouter },
    { kind: "router", createRouter: createDriveRouter },
    // END WORKFLOW AREA
  ];
}

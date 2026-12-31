import type { Router } from "express";
import { createWorkflowsRouter } from "./handlers/workflows/index.ts";

// BEGIN WORKFLOW AREA router-imports FOR express/add-handler
import { createCommitsRouter } from "./handlers/commits/index.ts";
import { createReviewRouter } from "./handlers/review/index.ts";
import { createScanRouter } from "./handlers/scan/index.ts";
import { createCheckoutRouter } from "./handlers/checkout/index.ts";
import { createRepoRouter } from "./handlers/repo/index.ts";
import { createWorkflowRunsRouter } from "./handlers/workflow-runs/index.ts";
import { createOpsProductsRouter } from "./handlers/ops-products/index.ts";
import { createAgentJobsRouter } from "./handlers/agent-jobs/index.ts";
import { createDeploymentsRouter } from "./handlers/deployments/index.ts";
import { createLandingsRouter } from "./handlers/landings/index.ts";
// END WORKFLOW AREA

/** A group router the app mounts (see {@link groupRouterMounts}). */
export type GroupRouterMount = {
  kind: "router";
  createRouter: () => Router;
};

/**
 * Every handler group, in mount order. `express/add-handler` adds new groups
 * inside the workflow areas.
 */
export function groupRouterMounts(): GroupRouterMount[] {
  return [
    // BEGIN WORKFLOW AREA router-mounts FOR express/add-handler
    { kind: "router", createRouter: createCommitsRouter },
    { kind: "router", createRouter: createReviewRouter },
    { kind: "router", createRouter: createScanRouter },
    { kind: "router", createRouter: createCheckoutRouter },
    { kind: "router", createRouter: createRepoRouter },
    { kind: "router", createRouter: createWorkflowRunsRouter },
    { kind: "router", createRouter: createOpsProductsRouter },
    { kind: "router", createRouter: createAgentJobsRouter },
    { kind: "router", createRouter: createLandingsRouter },
    { kind: "router", createRouter: createDeploymentsRouter },
    // END WORKFLOW AREA
    // Last, outside the area so new groups land before it: it mounts the whole
    // `workflows-http` router, which ends in its own catch-all
    // `[notFoundHandler, errorHandler]` for any unmatched `/api/*` path, so it
    // would 404 any router mounted after it.
    { kind: "router", createRouter: createWorkflowsRouter },
  ];
}

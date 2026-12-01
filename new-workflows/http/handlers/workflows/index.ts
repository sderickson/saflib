import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listWorkflowsOperationJsonSpec } from "@saflib/new-workflows-spec/operations/listWorkflows";
import { operationJsonSpec as getWorkflowStepsOperationJsonSpec } from "@saflib/new-workflows-spec/operations/getWorkflowSteps";
import { listWorkflowsHandler } from "./list.ts";
import { getWorkflowStepsHandler } from "./steps.ts";
// END WORKFLOW AREA

export function createWorkflowsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/workflows",
    ...createOperationScopedMiddleware(listWorkflowsOperationJsonSpec),
    listWorkflowsHandler,
  );

  router.get(
    "/workflows/:id/steps",
    ...createOperationScopedMiddleware(getWorkflowStepsOperationJsonSpec),
    getWorkflowStepsHandler,
  );
  // END WORKFLOW AREA

  return router;
}

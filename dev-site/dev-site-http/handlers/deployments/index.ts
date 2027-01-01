import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listDeploymentsOperationJsonSpec } from "@saflib/dev-site-spec/operations/listDeployments";
import { listDeploymentsHandler } from "./list.ts";
import { operationJsonSpec as startDeploymentOperationJsonSpec } from "@saflib/dev-site-spec/operations/startDeployment";
import { startDeploymentHandler } from "./start.ts";
import { operationJsonSpec as confirmDeploymentOperationJsonSpec } from "@saflib/dev-site-spec/operations/confirmDeployment";
import { confirmDeploymentHandler } from "./confirm.ts";
import { operationJsonSpec as cancelDeploymentOperationJsonSpec } from "@saflib/dev-site-spec/operations/cancelDeployment";
import { cancelDeploymentHandler } from "./cancel.ts";
// END WORKFLOW AREA

/** Deploys of the products' repositories, done by the runner on the host. */
export function createDeploymentsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/api/deployments",
    ...createOperationScopedMiddleware(listDeploymentsOperationJsonSpec),
    listDeploymentsHandler,
  );
  router.post(
    "/api/deployments",
    ...createOperationScopedMiddleware(startDeploymentOperationJsonSpec),
    startDeploymentHandler,
  );
  router.put(
    "/api/deployments/confirm",
    ...createOperationScopedMiddleware(confirmDeploymentOperationJsonSpec),
    confirmDeploymentHandler,
  );
  router.put(
    "/api/deployments/cancel",
    ...createOperationScopedMiddleware(cancelDeploymentOperationJsonSpec),
    cancelDeploymentHandler,
  );
  // END WORKFLOW AREA

  return router;
}

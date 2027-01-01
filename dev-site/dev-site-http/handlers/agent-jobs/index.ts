import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listAgentJobsOperationJsonSpec } from "@saflib/dev-site-spec/operations/listAgentJobs";
import { listAgentJobsHandler } from "./list.ts";
import { operationJsonSpec as createAgentJobOperationJsonSpec } from "@saflib/dev-site-spec/operations/createAgentJob";
import { createAgentJobHandler } from "./create.ts";
import { operationJsonSpec as getAgentJobOperationJsonSpec } from "@saflib/dev-site-spec/operations/getAgentJob";
import { getAgentJobHandler } from "./get.ts";
import { operationJsonSpec as sendAgentJobMessageOperationJsonSpec } from "@saflib/dev-site-spec/operations/sendAgentJobMessage";
import { sendAgentJobMessageHandler } from "./send-message.ts";
import { operationJsonSpec as stopAgentJobOperationJsonSpec } from "@saflib/dev-site-spec/operations/stopAgentJob";
import { stopAgentJobHandler } from "./stop.ts";
import { operationJsonSpec as deleteAgentJobOperationJsonSpec } from "@saflib/dev-site-spec/operations/deleteAgentJob";
import { deleteAgentJobHandler } from "./delete.ts";
import { operationJsonSpec as runAgentJobOperationJsonSpec } from "@saflib/dev-site-spec/operations/runAgentJob";
import { runAgentJobHandler } from "./run.ts";
import { operationJsonSpec as stopAgentJobRunOperationJsonSpec } from "@saflib/dev-site-spec/operations/stopAgentJobRun";
import { stopAgentJobRunHandler } from "./stop-run.ts";
import { operationJsonSpec as restoreAgentJobOperationJsonSpec } from "@saflib/dev-site-spec/operations/restoreAgentJob";
import { restoreAgentJobHandler } from "./restore.ts";
import { operationJsonSpec as deleteLandedBranchOperationJsonSpec } from "@saflib/dev-site-spec/operations/deleteLandedBranch";
import { deleteLandedBranchHandler } from "./delete-branch.ts";
// END WORKFLOW AREA

/** Work handed to agents, passed on to the runner on the host. */
export function createAgentJobsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/api/agent-jobs",
    ...createOperationScopedMiddleware(listAgentJobsOperationJsonSpec),
    listAgentJobsHandler,
  );
  router.post(
    "/api/agent-jobs",
    ...createOperationScopedMiddleware(createAgentJobOperationJsonSpec),
    createAgentJobHandler,
  );
  router.get(
    "/api/agent-jobs/:id",
    ...createOperationScopedMiddleware(getAgentJobOperationJsonSpec),
    getAgentJobHandler,
  );
  router.post(
    "/api/agent-jobs/:id/messages",
    ...createOperationScopedMiddleware(sendAgentJobMessageOperationJsonSpec),
    sendAgentJobMessageHandler,
  );
  router.put(
    "/api/agent-jobs/:id/stop",
    ...createOperationScopedMiddleware(stopAgentJobOperationJsonSpec),
    stopAgentJobHandler,
  );
  router.delete(
    "/api/agent-jobs/:id",
    ...createOperationScopedMiddleware(deleteAgentJobOperationJsonSpec),
    deleteAgentJobHandler,
  );
  router.put(
    "/api/agent-jobs/:id/run",
    ...createOperationScopedMiddleware(runAgentJobOperationJsonSpec),
    runAgentJobHandler,
  );
  router.delete(
    "/api/agent-jobs/:id/run",
    ...createOperationScopedMiddleware(stopAgentJobRunOperationJsonSpec),
    stopAgentJobRunHandler,
  );
  router.put(
    "/api/agent-jobs/:id/restore",
    ...createOperationScopedMiddleware(restoreAgentJobOperationJsonSpec),
    restoreAgentJobHandler,
  );
  router.put(
    "/api/landed-branches/delete",
    ...createOperationScopedMiddleware(deleteLandedBranchOperationJsonSpec),
    deleteLandedBranchHandler,
  );
  // END WORKFLOW AREA

  return router;
}

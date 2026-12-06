import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsIssuesSpec } from "@saflib/ops-spec/operations/listOpsIssues";
import { listOpsIssuesHandler } from "./list.ts";
import { operationJsonSpec as getOpsIssueSpec } from "@saflib/ops-spec/operations/getOpsIssue";
import { getOpsIssueHandler } from "./get.ts";
import { operationJsonSpec as listOpsIssueOccurrencesSpec } from "@saflib/ops-spec/operations/listOpsIssueOccurrences";
import { listOpsIssueOccurrencesHandler } from "./list-occurrences.ts";
import { operationJsonSpec as resolveOpsIssueSpec } from "@saflib/ops-spec/operations/resolveOpsIssue";
import { resolveOpsIssueHandler } from "./resolve.ts";
import { operationJsonSpec as ignoreOpsIssueSpec } from "@saflib/ops-spec/operations/ignoreOpsIssue";
import { ignoreOpsIssueHandler } from "./ignore.ts";
import { operationJsonSpec as reopenOpsIssueSpec } from "@saflib/ops-spec/operations/reopenOpsIssue";
import { reopenOpsIssueHandler } from "./reopen.ts";
// END WORKFLOW AREA

/** Ops routes for error issues. Each operation is mounted from its own spec. */
export function createIssuesRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsIssuesSpec, listOpsIssuesHandler);
  registerRoute(router, getOpsIssueSpec, getOpsIssueHandler);
  registerRoute(router, listOpsIssueOccurrencesSpec, listOpsIssueOccurrencesHandler);
  registerRoute(router, resolveOpsIssueSpec, resolveOpsIssueHandler);
  registerRoute(router, ignoreOpsIssueSpec, ignoreOpsIssueHandler);
  registerRoute(router, reopenOpsIssueSpec, reopenOpsIssueHandler);
  // END WORKFLOW AREA

  return router;
}

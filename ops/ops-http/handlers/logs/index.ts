import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsLogsSpec } from "@saflib/ops-spec/operations/listOpsLogs";
import { listOpsLogsHandler } from "./list.ts";
import { operationJsonSpec as listOpsLogGroupsSpec } from "@saflib/ops-spec/operations/listOpsLogGroups";
import { listOpsLogGroupsHandler } from "./list-groups.ts";
import { operationJsonSpec as listOpsLogTemplatesSpec } from "@saflib/ops-spec/operations/listOpsLogTemplates";
import { listOpsLogTemplatesHandler } from "./list-templates.ts";
import { operationJsonSpec as queryOpsLogsSpec } from "@saflib/ops-spec/operations/queryOpsLogs";
import { queryOpsLogsHandler } from "./query.ts";
import { operationJsonSpec as ingestOpsLogsSpec } from "@saflib/ops-spec/operations/ingestOpsLogs";
import { ingestOpsLogsHandler } from "./ingest.ts";
// END WORKFLOW AREA

/** Ops routes for persisted logs. Each operation is mounted from its own spec. */
export function createLogsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsLogsSpec, listOpsLogsHandler);
  registerRoute(router, listOpsLogGroupsSpec, listOpsLogGroupsHandler);
  registerRoute(router, listOpsLogTemplatesSpec, listOpsLogTemplatesHandler);
  registerRoute(router, queryOpsLogsSpec, queryOpsLogsHandler);
  registerRoute(router, ingestOpsLogsSpec, ingestOpsLogsHandler);
  // END WORKFLOW AREA

  return router;
}

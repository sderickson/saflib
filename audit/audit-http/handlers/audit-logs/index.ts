import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listAuditLogsOperationJsonSpec } from "@saflib/audit-spec/operations/listAuditLogs";
import { listAuditLogsHandler } from "./list.ts";
import { operationJsonSpec as sealAuditLogOperationJsonSpec } from "@saflib/audit-spec/operations/sealAuditLog";
import { sealAuditLogHandler } from "./seal.ts";
// END WORKFLOW AREA

/** Site-admin audit log routes: browse, and seal when the product sets it up. */
export function createAuditLogsGroupRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get("/audit-logs", ...createOperationScopedMiddleware(listAuditLogsOperationJsonSpec), listAuditLogsHandler);
  router.post("/audit-logs/seal", ...createOperationScopedMiddleware(sealAuditLogOperationJsonSpec), sealAuditLogHandler);
  // END WORKFLOW AREA

  return router;
}

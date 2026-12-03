import express, { type IRouter } from "express";
import { makeRegisterRoute } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as sealAuditLogMaintenanceOperationJsonSpec } from "@saflib/audit-spec/operations/sealAuditLogMaintenance";
import { sealAuditLogMaintenanceHandler } from "./seal-audit-log.ts";
import { operationJsonSpec as checkAuditLogRotationMaintenanceOperationJsonSpec } from "@saflib/audit-spec/operations/checkAuditLogRotationMaintenance";
import { checkAuditLogRotationMaintenanceHandler } from "./check-audit-log-rotation.ts";
// END WORKFLOW AREA

const registerRoute = makeRegisterRoute({});

/** Background audit seal and rotation watchdog routes under `/maintenance/*`. */
export function createAuditMaintenanceGroupRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, sealAuditLogMaintenanceOperationJsonSpec, sealAuditLogMaintenanceHandler);
  registerRoute(router, checkAuditLogRotationMaintenanceOperationJsonSpec, checkAuditLogRotationMaintenanceHandler);
  // END WORKFLOW AREA

  return router;
}

import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsBackupsSpec } from "@saflib/ops-spec/operations/listOpsBackups";
import { listOpsBackupsHandler } from "./list.ts";
import { operationJsonSpec as runOpsBackupsSpec } from "@saflib/ops-spec/operations/runOpsBackups";
import { runOpsBackupsHandler } from "./run.ts";
import { operationJsonSpec as runOpsBackupsMaintenanceSpec } from "@saflib/ops-spec/operations/runOpsBackupsMaintenance";
import { runOpsBackupsMaintenanceHandler } from "./run-maintenance.ts";
import { operationJsonSpec as ackOpsBackupSpec } from "@saflib/ops-spec/operations/ackOpsBackup";
import { ackOpsBackupHandler } from "./ack.ts";
// END WORKFLOW AREA

/** Ops routes for backups. Each operation is mounted from its own spec. */
export function createBackupsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsBackupsSpec, listOpsBackupsHandler);
  registerRoute(router, runOpsBackupsSpec, runOpsBackupsHandler);
  registerRoute(router, runOpsBackupsMaintenanceSpec, runOpsBackupsMaintenanceHandler);
  registerRoute(router, ackOpsBackupSpec, ackOpsBackupHandler);
  // END WORKFLOW AREA

  return router;
}

import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { runBackupsMaintenance } from "../../backups/runner.ts";
import { opsServiceStorage } from "../../context.ts";

/** The daily maintenance, run by the product's `backups` cron job. */
export const runOpsBackupsMaintenanceHandler = createHandler(async function (_req, res) {
  const { backups } = opsServiceStorage.getStore()!;
  const response: OpsResponseBody["runOpsBackupsMaintenance"][200] = backups
    ? { configured: true, ...(await runBackupsMaintenance(backups)) }
    : { configured: false, backed_up: 0, failed: 0, removed: 0, verified: 0 };
  res.status(200).json(response);
});

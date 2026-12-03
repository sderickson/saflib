import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { recentBackups } from "../../backups/runner.ts";
import { opsServiceStorage } from "../../context.ts";
import { toResponse } from "./_helpers.ts";

export const listOpsBackupsHandler = createHandler(async function (req, res) {
  const { backups } = opsServiceStorage.getStore()!;
  const days = Math.min(Math.max(Number(req.query.days ?? 62) || 62, 1), 400);
  const response: OpsResponseBody["listOpsBackups"][200] = backups
    ? {
        configured: true,
        retention_days: backups.config.retentionDays ?? 14,
        databases: backups.config.databases.map((d) => d.name),
        backups: (await recentBackups(backups, days)).map(toResponse),
      }
    : { configured: false, retention_days: null, databases: [], backups: [] };
  res.status(200).json(response);
});

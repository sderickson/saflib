import { createHandler } from "@saflib/express";
import { pruneResolvedAlerts, upsertAlerts, type IncomingAlert } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../../context.ts";

export const receiveOpsAlertsHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const alerts = (req.body as { alerts: IncomingAlert[] }).alerts;
  const received = await throwError(upsertAlerts(dbKey, alerts));
  // Keep 30 days of resolved alerts; pruning here is a cheap indexed delete.
  await throwError(pruneResolvedAlerts(dbKey, new Date(Date.now() - 30 * 86_400_000)));
  const response: OpsResponseBody["receiveOpsAlerts"][200] = { received };
  res.status(200).json(response);
});

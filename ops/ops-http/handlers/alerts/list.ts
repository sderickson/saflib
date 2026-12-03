import { createHandler } from "@saflib/express";
import { listAlerts, type OpsAlert } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../../context.ts";
import { queryDate, queryString } from "../_helpers.ts";
import { mapAlert, WATCHDOG_ALERTNAME } from "./_helpers.ts";

export const listOpsAlertsHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const status = queryString(req.query.status) ?? "firing";
  const rows = await throwError(
    listAlerts(dbKey, {
      statuses: status === "all" ? undefined : [status as OpsAlert["status"]],
      activeSince: queryDate(req.query.since),
      unacked: String(req.query.unacked) === "true",
      excludeAlertnames: [WATCHDOG_ALERTNAME],
      limit: req.query.limit === undefined ? undefined : Number(req.query.limit),
    }),
  );
  const response: OpsResponseBody["listOpsAlerts"][200] = { alerts: rows.map(mapAlert) };
  res.status(200).json(response);
});

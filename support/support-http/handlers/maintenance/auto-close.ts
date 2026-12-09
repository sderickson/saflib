import { createHandler } from "@saflib/express";
import { getSafReporters } from "@saflib/node";
import type { ResponseBody } from "@saflib/support-spec/operations/runSupportAutoCloseMaintenance";
import { supportServiceStorage } from "../../context.ts";
import { runSupportAutoClose } from "../../lib/auto-close.ts";

/** The daily reminder and auto-close pass (`POST /maintenance/support-auto-close`). */
export const runSupportAutoCloseMaintenanceHandler = createHandler(async (_req, res) => {
  const { dbKey, notifier } = supportServiceStorage.getStore()!;
  const { reminded, closed } = await runSupportAutoClose({ dbKey, notifier });
  getSafReporters().log.info("support auto-close pass", { reminded: reminded.length, closed: closed.length });
  const response: ResponseBody["runSupportAutoCloseMaintenance"][200] = { reminded: reminded.length, closed: closed.length };
  res.status(200).json(response);
});

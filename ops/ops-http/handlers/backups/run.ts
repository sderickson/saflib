import { createHandler } from "@saflib/express";
import { getSafReporters } from "@saflib/node";
import createError from "http-errors";
import { runManualBackups } from "../../backups/runner.ts";
import { opsServiceStorage } from "../../context.ts";

export const runOpsBackupsHandler = createHandler(async function (_req, res) {
  const { backups } = opsServiceStorage.getStore()!;
  if (!backups) throw createError(404, "Backups aren't configured");
  // Uploads can take a while; the page polls GET /ops/backups.
  void runManualBackups(backups).catch((e) => getSafReporters().logError(e instanceof Error ? e : new Error(String(e))));
  res.status(202).json({ started: true });
});

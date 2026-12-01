import { createHandler } from "@saflib/express";
import {
  ackBackup,
  OpsBackupNotAcknowledgeableError,
  OpsBackupNotFoundError,
} from "@saflib/ops-db";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { callerActor } from "../_helpers.ts";
import { toResponse } from "./_helpers.ts";

export const ackOpsBackupHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = (req.body ?? {}) as OpsRequestBody["ackOpsBackup"];
  const { result, error } = await ackBackup(dbKey, String(req.params.id), { by: callerActor(res), note: body?.note });
  if (error) {
    if (error instanceof OpsBackupNotFoundError) throw createError(404, `No backup with id ${req.params.id}`);
    if (error instanceof OpsBackupNotAcknowledgeableError) {
      throw createError(409, "Only a failed or suspicious backup can be acknowledged");
    }
    throw error satisfies never;
  }
  const response: OpsResponseBody["ackOpsBackup"][200] = { backup: toResponse(result) };
  res.status(200).json(response);
});

import { createHandler } from "@saflib/express";
import { OpsSecurityScanAckNotFoundError, removeSecurityScanAck } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { mapSecurityScanAck } from "./_helpers.ts";

export const removeOpsSecurityScanAckHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const { result, error } = await removeSecurityScanAck(dbKey, String(req.params.id));
  if (error) {
    if (error instanceof OpsSecurityScanAckNotFoundError) throw createError(404, `No acknowledgement with id ${req.params.id}`);
    throw error satisfies never;
  }
  const response: OpsResponseBody["removeOpsSecurityScanAck"][200] = { ack: mapSecurityScanAck(result) };
  res.status(200).json(response);
});

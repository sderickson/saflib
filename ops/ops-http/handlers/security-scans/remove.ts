import { createHandler } from "@saflib/express";
import {
  OpsSecurityScanNotFoundError,
  removeSecurityScan,
  type OpsSecurityScanKind,
} from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";

export const removeOpsSecurityScanHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const kind = String(req.query.kind) as OpsSecurityScanKind;
  const target = String(req.query.target);
  const { result, error } = await removeSecurityScan(dbKey, kind, target);
  if (error) {
    if (error instanceof OpsSecurityScanNotFoundError) throw createError(404, `No ${kind} scan of ${target}`);
    throw error satisfies never;
  }
  const response: OpsResponseBody["removeOpsSecurityScan"][200] = result;
  res.status(200).json(response);
});

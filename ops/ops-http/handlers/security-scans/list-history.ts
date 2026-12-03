import { createHandler } from "@saflib/express";
import { listSecurityScanHistory, type OpsSecurityScanKind } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../../context.ts";
import { mapSecurityScan } from "./_helpers.ts";

export const listOpsSecurityScanHistoryHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const rows = await throwError(
    listSecurityScanHistory(dbKey, {
      kind: String(req.query.kind) as OpsSecurityScanKind,
      target: String(req.query.target),
      limit: req.query.limit === undefined ? undefined : Number(req.query.limit),
    }),
  );
  const response: OpsResponseBody["listOpsSecurityScanHistory"][200] = { scans: rows.map(mapSecurityScan) };
  res.status(200).json(response);
});

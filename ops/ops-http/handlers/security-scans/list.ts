import { createHandler } from "@saflib/express";
import { listLatestSecurityScans, listSecurityScanAcks } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../../context.ts";
import { effectiveScanStatus, indexAcks } from "../../security-scans/effective-status.ts";
import { isSecurityScanStale } from "../../security-scans/staleness.ts";
import { mapSecurityScan, mapSecurityScanAck } from "./_helpers.ts";

export const listOpsSecurityScansHandler = createHandler(async function (_req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const now = new Date();
  const rows = await throwError(listLatestSecurityScans(dbKey));
  const acks = await throwError(listSecurityScanAcks(dbKey, now));
  const acked = indexAcks(acks);
  const response: OpsResponseBody["listOpsSecurityScans"][200] = {
    scans: rows.map((row) => ({
      ...mapSecurityScan(row),
      stale: isSecurityScanStale(row, now),
      effective_status: effectiveScanStatus(row, acked),
    })),
    acks: acks.map(mapSecurityScanAck),
  };
  res.status(200).json(response);
});

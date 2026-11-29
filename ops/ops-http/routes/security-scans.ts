import { createHandler } from "@saflib/express";
import type { OpsResponseBody, OpsSecurityScanResponse } from "@saflib/ops-spec";
import {
  listLatestSecurityScans,
  listSecurityScanHistory,
  pruneSecurityScans,
  recordSecurityScan,
  type OpsSecurityScanEntity,
  type OpsSecurityScanKind,
  type RecordSecurityScanParams,
} from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../context.ts";
import type { OpsCaller } from "../auth/ops-token-resolver.ts";

/** How long scan reports are kept (each scan's latest is kept regardless). */
export const SECURITY_SCAN_RETENTION_DAYS = 180;

/** A stored report as the API returns it, findings under `untrusted`. */
export function mapSecurityScan(row: OpsSecurityScanEntity): OpsSecurityScanResponse {
  return {
    id: row.id,
    kind: row.kind,
    target: row.target,
    status: row.status,
    summary: row.summary,
    ran_at: row.ran_at.toISOString(),
    received_at: row.received_at.toISOString(),
    reported_by: row.reported_by,
    commit: row.commit,
    image_digest: row.image_digest,
    report_url: row.report_url,
    untrusted: { findings: row.findings },
  };
}

type ReportBody = Pick<RecordSecurityScanParams, "kind" | "target" | "status" | "findings" | "summary"> & {
  ran_at: string;
  commit?: string;
  image_digest?: string;
  report_url?: string;
};

export const reportOpsSecurityScanHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = req.body as ReportBody;
  const caller = res.locals.opsToken as OpsCaller;
  const now = new Date();
  const row = await throwError(
    recordSecurityScan(dbKey, {
      kind: body.kind,
      target: body.target,
      status: body.status,
      findings: body.findings,
      summary: body.summary,
      ran_at: new Date(body.ran_at),
      received_at: now,
      reported_by: caller.id,
      commit: body.commit ?? null,
      image_digest: body.image_digest ?? null,
      report_url: body.report_url ?? null,
    }),
  );
  // Reports arrive weekly per scan; pruning on arrival keeps the table small.
  await throwError(pruneSecurityScans(dbKey, new Date(now.getTime() - SECURITY_SCAN_RETENTION_DAYS * 86_400_000)));
  const response: OpsResponseBody["reportOpsSecurityScan"][200] = { scan: mapSecurityScan(row) };
  res.status(200).json(response);
});

export const listOpsSecurityScansHandler = createHandler(async function (_req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const rows = await throwError(listLatestSecurityScans(dbKey));
  const response: OpsResponseBody["listOpsSecurityScans"][200] = { scans: rows.map(mapSecurityScan) };
  res.status(200).json(response);
});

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

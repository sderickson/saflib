import { createHandler } from "@saflib/express";
import type { OpsRequestBody, OpsResponseBody, OpsSecurityScanResponse } from "@saflib/ops-spec";
import {
  ackSecurityScanRules,
  listLatestSecurityScans,
  listSecurityScanAcks,
  listSecurityScanHistory,
  OpsSecurityScanAckNotFoundError,
  OpsSecurityScanNotFoundError,
  pruneSecurityScans,
  recordSecurityScan,
  removeSecurityScan,
  removeSecurityScanAck,
  type OpsSecurityScanAckEntity,
  type OpsSecurityScanEntity,
  type OpsSecurityScanKind,
} from "@saflib/ops-db";
import createError from "http-errors";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../context.ts";
import type { OpsCaller } from "../auth/ops-token-resolver.ts";
import { isSecurityScanStale } from "../security-scans/staleness.ts";
import { effectiveScanStatus, indexAcks } from "../security-scans/effective-status.ts";
import { callerActor } from "./_helpers.ts";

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
    image: row.image,
    image_digest: row.image_digest,
    report_url: row.report_url,
    untrusted: { findings: row.findings },
  };
}

/** An acknowledgement as the API returns it. */
export function mapSecurityScanAck(row: OpsSecurityScanAckEntity): OpsResponseBody["removeOpsSecurityScanAck"][200]["ack"] {
  return {
    id: row.id,
    kind: row.kind,
    target: row.target,
    rule: row.rule,
    note: row.note,
    until: row.until.toISOString(),
    acked_at: row.acked_at.toISOString(),
    acked_by: row.acked_by,
  };
}

/** The furthest out an acknowledgement's revisit date may be. */
export const SECURITY_SCAN_ACK_MAX_DAYS = 366;

export const reportOpsSecurityScanHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = req.body as OpsRequestBody["reportOpsSecurityScan"];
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
      image: body.image ?? null,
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

export const ackOpsSecurityScanFindingsHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = req.body as OpsRequestBody["ackOpsSecurityScanFindings"];
  const now = new Date();
  const until = new Date(body.until);
  if (until <= now) throw createError(400, "The revisit date has to be in the future");
  if (until.getTime() - now.getTime() > SECURITY_SCAN_ACK_MAX_DAYS * 86_400_000) {
    throw createError(400, "The revisit date can be at most a year out");
  }
  const rows = await throwError(
    ackSecurityScanRules(dbKey, {
      kind: body.kind,
      target: body.target,
      rules: body.rules,
      note: body.note,
      until,
      by: callerActor(res),
      at: now,
    }),
  );
  const response: OpsResponseBody["ackOpsSecurityScanFindings"][200] = { acks: rows.map(mapSecurityScanAck) };
  res.status(200).json(response);
});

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

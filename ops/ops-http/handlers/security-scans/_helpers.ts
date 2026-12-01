import { type OpsSecurityScanAckEntity, type OpsSecurityScanEntity } from "@saflib/ops-db";
import type { OpsResponseBody, OpsSecurityScanResponse } from "@saflib/ops-spec";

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

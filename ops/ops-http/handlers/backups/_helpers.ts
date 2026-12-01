import { type OpsBackup } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";

export type BackupResponse = OpsResponseBody["listOpsBackups"][200]["backups"][number];

export function toResponse(b: OpsBackup): BackupResponse {
  return {
    id: b.id,
    database: b.database,
    tag: b.tag,
    status: b.status,
    started_at: b.started_at.toISOString(),
    finished_at: b.finished_at?.toISOString() ?? null,
    size_bytes: b.size_bytes,
    raw_bytes: b.raw_bytes,
    sha256: b.sha256,
    object_key: b.object_key,
    migration: b.migration,
    tables: b.stats?.tables ?? {},
    problems: b.problems ?? [],
    error: b.error,
    verified_at: b.verified_at?.toISOString() ?? null,
    verified_ok: b.verified_ok,
    acked_at: b.acked_at?.toISOString() ?? null,
    acked_by: b.acked_by,
    ack_note: b.ack_note,
  };
}

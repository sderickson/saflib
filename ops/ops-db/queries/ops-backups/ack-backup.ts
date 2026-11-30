import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";
import { OpsBackupNotAcknowledgeableError, OpsBackupNotFoundError } from "../../errors.ts";

/** Who acknowledged a backup, and why. */
export interface AckBackupParams {
  /** `user:<id>` or `ops_token:<id>`. */
  by: string;
  note?: string | null;
  at?: Date;
}

/**
 * Mark a failed or suspicious backup as expected: a suspicious one then
 * counts as passed, and a failure stops counting as a problem. Acknowledging
 * again updates who, when and the note.
 */
export const ackBackup = queryWrapper(
  async (
    dbKey: DbKey,
    id: string,
    params: AckBackupParams,
  ): Promise<ReturnsError<OpsBackup, OpsBackupNotFoundError | OpsBackupNotAcknowledgeableError>> => {
    const db = opsDbManager.get(dbKey)!;
    const existing = await db.query.opsBackups.findFirst({ where: eq(opsBackups.id, id) });
    if (!existing) return { error: new OpsBackupNotFoundError() };
    if (existing.status !== "failed" && existing.status !== "suspicious") {
      return { error: new OpsBackupNotAcknowledgeableError() };
    }
    const [row] = await db
      .update(opsBackups)
      .set({ acked_at: params.at ?? new Date(), acked_by: params.by, ack_note: params.note?.trim() || null })
      .where(eq(opsBackups.id, id))
      .returning();
    return { result: row! };
  },
);

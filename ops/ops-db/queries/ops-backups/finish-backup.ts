import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup, type OpsBackupStatus } from "../../schema.ts";
import { OpsBackupNotFoundError } from "../../errors.ts";

/** Record how a claimed backup ended. */
export const finishBackup = queryWrapper(
  async (
    dbKey: DbKey,
    id: string,
    fields: Pick<Partial<OpsBackup>, "size_bytes" | "raw_bytes" | "sha256" | "object_key" | "migration" | "stats" | "problems" | "error"> & {
      status: Exclude<OpsBackupStatus, "running">;
      finished_at?: Date;
    },
  ): Promise<ReturnsError<OpsBackup, OpsBackupNotFoundError>> => {
    const db = opsDbManager.get(dbKey)!;
    const [row] = await db
      .update(opsBackups)
      .set({
        status: fields.status,
        finished_at: fields.finished_at ?? new Date(),
        size_bytes: fields.size_bytes ?? null,
        raw_bytes: fields.raw_bytes ?? null,
        sha256: fields.sha256 ?? null,
        object_key: fields.object_key ?? null,
        migration: fields.migration ?? null,
        stats: fields.stats ?? null,
        problems: fields.problems?.length ? fields.problems : null,
        error: fields.error ?? null,
      })
      .where(eq(opsBackups.id, id))
      .returning();
    if (!row) return { error: new OpsBackupNotFoundError() };
    return { result: row };
  },
);

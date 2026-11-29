import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, isNull, lt } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";

/** Kept backups started before `before` (retention candidates). */
export const listBackupsStartedBefore = queryWrapper(
  async (dbKey: DbKey, before: Date): Promise<ReturnsError<OpsBackup[], never>> => {
    const db = opsDbManager.get(dbKey)!;
    const rows = await db.select().from(opsBackups).where(and(lt(opsBackups.started_at, before), isNull(opsBackups.deleted_at)));
    return { result: rows };
  },
);

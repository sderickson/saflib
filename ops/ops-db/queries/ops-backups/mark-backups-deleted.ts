import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { inArray } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups } from "../../schema.ts";

/** Mark backups as removed by retention (their stored objects deleted). Returns how many were marked. */
export const markBackupsDeleted = queryWrapper(
  async (dbKey: DbKey, ids: string[], at: Date = new Date()): Promise<ReturnsError<number, never>> => {
    if (!ids.length) return { result: 0 };
    const db = opsDbManager.get(dbKey)!;
    const rows = await db.update(opsBackups).set({ deleted_at: at }).where(inArray(opsBackups.id, ids)).returning({ id: opsBackups.id });
    return { result: rows.length };
  },
);

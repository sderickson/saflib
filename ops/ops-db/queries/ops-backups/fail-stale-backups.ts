import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, eq, lt } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups } from "../../schema.ts";

/**
 * Backups left `running` by a process that died mid-way: marked failed so
 * they don't look in progress forever. Returns how many.
 */
export const failStaleBackups = queryWrapper(
  async (dbKey: DbKey, startedBefore: Date, now: Date = new Date()): Promise<ReturnsError<number, never>> => {
    const db = opsDbManager.get(dbKey)!;
    const rows = await db
      .update(opsBackups)
      .set({ status: "failed", finished_at: now, error: "Interrupted (the process stopped mid-backup)" })
      .where(and(eq(opsBackups.status, "running"), lt(opsBackups.started_at, startedBefore)))
      .returning({ id: opsBackups.id });
    return { result: rows.length };
  },
);

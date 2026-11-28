import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, desc, gte, isNull } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";

/** Kept backups started since `since` (default: all), newest first, at most `limit` (default 1000). */
export const listBackups = queryWrapper(
  async (dbKey: DbKey, params: { since?: Date; limit?: number } = {}): Promise<ReturnsError<OpsBackup[], never>> => {
    const db = opsDbManager.get(dbKey)!;
    const rows = await db
      .select()
      .from(opsBackups)
      .where(and(params.since ? gte(opsBackups.started_at, params.since) : undefined, isNull(opsBackups.deleted_at)))
      .orderBy(desc(opsBackups.started_at))
      .limit(params.limit ?? 1000);
    return { result: rows };
  },
);

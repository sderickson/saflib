import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";

/**
 * The newest kept backup of `database` that was inspected (`ok` or
 * `suspicious`, with stats): what a new backup's size is compared with, so a
 * real change is flagged once rather than on every backup after it.
 */
export const getLatestInspectedBackup = queryWrapper(
  async (dbKey: DbKey, database: string): Promise<ReturnsError<OpsBackup | undefined, never>> => {
    const db = opsDbManager.get(dbKey)!;
    const row = await db.query.opsBackups.findFirst({
      where: and(
        eq(opsBackups.database, database),
        inArray(opsBackups.status, ["ok", "suspicious"]),
        isNotNull(opsBackups.stats),
        isNull(opsBackups.deleted_at),
      ),
      orderBy: [desc(opsBackups.started_at)],
    });
    return { result: row };
  },
);

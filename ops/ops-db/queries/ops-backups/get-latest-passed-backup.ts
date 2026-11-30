import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, desc, eq, isNotNull, isNull, or } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";

/**
 * The newest kept backup of `database` that passed its checks (`ok`, or
 * `suspicious` and acknowledged as expected); undefined when there's none yet.
 */
export const getLatestPassedBackup = queryWrapper(
  async (dbKey: DbKey, database: string): Promise<ReturnsError<OpsBackup | undefined, never>> => {
    const db = opsDbManager.get(dbKey)!;
    const row = await db.query.opsBackups.findFirst({
      where: and(
        eq(opsBackups.database, database),
        or(eq(opsBackups.status, "ok"), and(eq(opsBackups.status, "suspicious"), isNotNull(opsBackups.acked_at))),
        isNull(opsBackups.deleted_at),
      ),
      orderBy: [desc(opsBackups.started_at)],
    });
    return { result: row };
  },
);

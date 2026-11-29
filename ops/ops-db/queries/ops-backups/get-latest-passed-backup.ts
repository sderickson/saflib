import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, desc, eq, isNull } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";

/** The newest kept backup of `database` that passed its checks (`ok`); undefined when there's none yet. */
export const getLatestPassedBackup = queryWrapper(
  async (dbKey: DbKey, database: string): Promise<ReturnsError<OpsBackup | undefined, never>> => {
    const db = opsDbManager.get(dbKey)!;
    const row = await db.query.opsBackups.findFirst({
      where: and(eq(opsBackups.database, database), eq(opsBackups.status, "ok"), isNull(opsBackups.deleted_at)),
      orderBy: [desc(opsBackups.started_at)],
    });
    return { result: row };
  },
);

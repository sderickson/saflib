import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";
import { OpsBackupNotFoundError } from "../../errors.ts";

/** One backup by id (kept or removed by retention). */
export const getBackup = queryWrapper(
  async (dbKey: DbKey, id: string): Promise<ReturnsError<OpsBackup, OpsBackupNotFoundError>> => {
    const db = opsDbManager.get(dbKey)!;
    const row = await db.query.opsBackups.findFirst({ where: eq(opsBackups.id, id) });
    if (!row) return { error: new OpsBackupNotFoundError() };
    return { result: row };
  },
);

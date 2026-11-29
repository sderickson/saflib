import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup } from "../../schema.ts";
import { OpsBackupNotFoundError } from "../../errors.ts";

/** Record a read-back of a stored backup: whether its hash still matched. */
export const recordBackupVerification = queryWrapper(
  async (dbKey: DbKey, id: string, ok: boolean, at: Date = new Date()): Promise<ReturnsError<OpsBackup, OpsBackupNotFoundError>> => {
    const db = opsDbManager.get(dbKey)!;
    const [row] = await db.update(opsBackups).set({ verified_at: at, verified_ok: ok }).where(eq(opsBackups.id, id)).returning();
    if (!row) return { error: new OpsBackupNotFoundError() };
    return { result: row };
  },
);

import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { generateShortId } from "@saflib/drizzle";
import { opsDbManager } from "../../instances.ts";
import { opsBackups, type OpsBackup, type OpsBackupTag } from "../../schema.ts";
import { OpsBackupAlreadyClaimedError } from "../../errors.ts";

/**
 * Claim a backup: insert a `running` row for `claimKey`. Each key is claimed
 * once, so when two processes (blue/green) race, one gets
 * OpsBackupAlreadyClaimedError and skips it.
 */
export const claimBackup = queryWrapper(
  async (
    dbKey: DbKey,
    params: { database: string; tag: OpsBackupTag; claimKey: string; now?: Date; sourcePath?: string | null },
  ): Promise<ReturnsError<OpsBackup, OpsBackupAlreadyClaimedError>> => {
    const db = opsDbManager.get(dbKey)!;
    const [row] = await db
      .insert(opsBackups)
      .values({
        id: generateShortId(),
        database: params.database,
        tag: params.tag,
        claim_key: params.claimKey,
        started_at: params.now ?? new Date(),
        status: "running",
        source_path: params.sourcePath ?? null,
      })
      .onConflictDoNothing({ target: opsBackups.claim_key })
      .returning();
    if (!row) return { error: new OpsBackupAlreadyClaimedError() };
    return { result: row };
  },
);

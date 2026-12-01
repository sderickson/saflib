import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, inArray, lt, notInArray } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsSecurityScanTable } from "../../schema.ts";
import { listLatestSecurityScans } from "./list-latest-security-scans.ts";

/**
 * Delete reports that ran before `before`, except each kind and target's
 * latest: a scan that stopped reporting keeps its last result, so it still
 * shows (and reads as stale). Returns how many were deleted.
 */
export const pruneSecurityScans = queryWrapper(
  async (dbKey: DbKey, before: Date): Promise<ReturnsError<number, never>> => {
    const db = opsDbManager.get(dbKey)!;
    const { result: latest } = await listLatestSecurityScans(dbKey);
    const keep = (latest ?? []).map((row) => row.id);
    const old = await db
      .select({ id: opsSecurityScanTable.id })
      .from(opsSecurityScanTable)
      .where(
        and(
          lt(opsSecurityScanTable.ran_at, before),
          keep.length ? notInArray(opsSecurityScanTable.id, keep) : undefined,
        ),
      );
    if (old.length === 0) return { result: 0 };
    await db.delete(opsSecurityScanTable).where(
      inArray(
        opsSecurityScanTable.id,
        old.map((row) => row.id),
      ),
    );
    return { result: old.length };
  },
);

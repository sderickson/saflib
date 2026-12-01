import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { asc, desc } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsSecurityScanTable, type OpsSecurityScanEntity } from "../../schema.ts";

/**
 * The latest report (by `ran_at`, then arrival) for each kind and target,
 * sorted by kind then target: the current state of every scan.
 */
export const listLatestSecurityScans = queryWrapper(
  async (dbKey: DbKey): Promise<ReturnsError<OpsSecurityScanEntity[], never>> => {
    const db = opsDbManager.get(dbKey)!;
    // Reports are few (a handful of targets, weekly), so newest-first and
    // keeping the first per key is simpler than a grouped self-join.
    const rows = await db
      .select()
      .from(opsSecurityScanTable)
      .orderBy(
        asc(opsSecurityScanTable.kind),
        asc(opsSecurityScanTable.target),
        desc(opsSecurityScanTable.ran_at),
        desc(opsSecurityScanTable.received_at),
      );
    const seen = new Set<string>();
    const latest = rows.filter((row) => {
      const key = `${row.kind}\u0000${row.target}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { result: latest };
  },
);

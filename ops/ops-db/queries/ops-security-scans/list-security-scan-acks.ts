import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { asc, gt } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsSecurityScanAckTable, type OpsSecurityScanAckEntity } from "../../schema.ts";

/**
 * Acknowledgements still in force at `now` (their `until` is later), sorted
 * by kind, target and rule. Lapsed ones are left out: their findings count
 * again.
 */
export const listSecurityScanAcks = queryWrapper(
  async (dbKey: DbKey, now: Date = new Date()): Promise<ReturnsError<OpsSecurityScanAckEntity[], never>> => {
    const db = opsDbManager.get(dbKey)!;
    const rows = await db
      .select()
      .from(opsSecurityScanAckTable)
      .where(gt(opsSecurityScanAckTable.until, now))
      .orderBy(asc(opsSecurityScanAckTable.kind), asc(opsSecurityScanAckTable.target), asc(opsSecurityScanAckTable.rule));
    return { result: rows };
  },
);

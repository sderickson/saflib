import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { opsDbManager } from "../../instances.ts";
import { opsSecurityScanTable, type OpsSecurityScanEntity } from "../../schema.ts";

/** A report to record: everything but the id. */
export type RecordSecurityScanParams = Omit<OpsSecurityScanEntity, "id">;

/** Record one security scan report. Returns the stored row. */
export const recordSecurityScan = queryWrapper(
  async (dbKey: DbKey, params: RecordSecurityScanParams): Promise<ReturnsError<OpsSecurityScanEntity, never>> => {
    const db = opsDbManager.get(dbKey)!;
    const [row] = await db.insert(opsSecurityScanTable).values(params).returning();
    return { result: row! };
  },
);

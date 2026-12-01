import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsSecurityScanAckTable, type OpsSecurityScanAckEntity } from "../../schema.ts";
import { OpsSecurityScanAckNotFoundError } from "../../errors.ts";

/** Withdraw an acknowledgement, so its findings count again. Returns it. */
export const removeSecurityScanAck = queryWrapper(
  async (
    dbKey: DbKey,
    id: string,
  ): Promise<ReturnsError<OpsSecurityScanAckEntity, OpsSecurityScanAckNotFoundError>> => {
    const db = opsDbManager.get(dbKey)!;
    const [row] = await db.delete(opsSecurityScanAckTable).where(eq(opsSecurityScanAckTable.id, id)).returning();
    if (!row) return { error: new OpsSecurityScanAckNotFoundError() };
    return { result: row };
  },
);

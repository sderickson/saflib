import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import { opsSecurityScanAckTable, opsSecurityScanTable, type OpsSecurityScanKind } from "../../schema.ts";
import { OpsSecurityScanNotFoundError } from "../../errors.ts";

/**
 * Forget a scan that no longer runs (a retired host or image): deletes all its
 * reports and acknowledgements. If it reports again it starts over. Returns
 * how many reports were deleted.
 */
export const removeSecurityScan = queryWrapper(
  async (
    dbKey: DbKey,
    kind: OpsSecurityScanKind,
    target: string,
  ): Promise<ReturnsError<{ reports: number }, OpsSecurityScanNotFoundError>> => {
    const db = opsDbManager.get(dbKey)!;
    const removed = await db
      .delete(opsSecurityScanTable)
      .where(and(eq(opsSecurityScanTable.kind, kind), eq(opsSecurityScanTable.target, target)))
      .returning({ id: opsSecurityScanTable.id });
    if (!removed.length) return { error: new OpsSecurityScanNotFoundError() };
    await db
      .delete(opsSecurityScanAckTable)
      .where(and(eq(opsSecurityScanAckTable.kind, kind), eq(opsSecurityScanAckTable.target, target)));
    return { result: { reports: removed.length } };
  },
);

import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, desc, eq } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import {
  opsSecurityScanTable,
  type OpsSecurityScanEntity,
  type OpsSecurityScanKind,
} from "../../schema.ts";

/** One scan's reports (a kind and a target), newest first, at most `limit` (default 50). */
export const listSecurityScanHistory = queryWrapper(
  async (
    dbKey: DbKey,
    params: { kind: OpsSecurityScanKind; target: string; limit?: number },
  ): Promise<ReturnsError<OpsSecurityScanEntity[], never>> => {
    const db = opsDbManager.get(dbKey)!;
    const rows = await db
      .select()
      .from(opsSecurityScanTable)
      .where(and(eq(opsSecurityScanTable.kind, params.kind), eq(opsSecurityScanTable.target, params.target)))
      .orderBy(desc(opsSecurityScanTable.ran_at), desc(opsSecurityScanTable.received_at))
      .limit(params.limit ?? 50);
    return { result: rows };
  },
);

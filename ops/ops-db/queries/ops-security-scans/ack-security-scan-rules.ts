import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { sql } from "drizzle-orm";
import { opsDbManager } from "../../instances.ts";
import {
  opsSecurityScanAckTable,
  type OpsSecurityScanAckEntity,
  type OpsSecurityScanKind,
} from "../../schema.ts";

/** Which findings to accept, until when, and why. */
export interface AckSecurityScanRulesParams {
  kind: OpsSecurityScanKind;
  target: string;
  /** Finding rules (CVE ids, ZAP alert ids, testssl checks). */
  rules: string[];
  note: string;
  until: Date;
  /** `user:<id>` or `ops_token:<id>`. */
  by: string;
  at?: Date;
}

/**
 * Accept findings with these rules on one scan until `until`. A rule that's
 * already acknowledged gets the new note, date and who.
 */
export const ackSecurityScanRules = queryWrapper(
  async (
    dbKey: DbKey,
    params: AckSecurityScanRulesParams,
  ): Promise<ReturnsError<OpsSecurityScanAckEntity[], never>> => {
    const db = opsDbManager.get(dbKey)!;
    const rules = [...new Set(params.rules.map((r) => r.trim()).filter(Boolean))];
    if (rules.length === 0) return { result: [] };
    const acked_at = params.at ?? new Date();
    const note = params.note.trim();
    const rows = await db
      .insert(opsSecurityScanAckTable)
      .values(
        rules.map((rule) => ({
          kind: params.kind,
          target: params.target,
          rule,
          note,
          until: params.until,
          acked_at,
          acked_by: params.by,
        })),
      )
      .onConflictDoUpdate({
        target: [opsSecurityScanAckTable.kind, opsSecurityScanAckTable.target, opsSecurityScanAckTable.rule],
        set: {
          note: sql`excluded.note`,
          until: sql`excluded.until`,
          acked_at: sql`excluded.acked_at`,
          acked_by: sql`excluded.acked_by`,
        },
      })
      .returning();
    return { result: rows };
  },
);

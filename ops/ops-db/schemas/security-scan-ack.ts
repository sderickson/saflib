import { sqliteTable, text, integer, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import { opsSecurityScanKinds, type OpsSecurityScanKind } from "./security-scan.ts";

/**
 * Someone's acknowledgement that one finding rule (a CVE, a ZAP alert id, a
 * testssl check) on one scan (kind and target) is accepted until a revisit
 * date: until then, findings with that rule don't count toward the scan's
 * status. Acknowledging again replaces the note, date and who.
 */
export interface OpsSecurityScanAckEntity {
  id: string;
  kind: OpsSecurityScanKind;
  /** The scan's target, as its reports name it. */
  target: string;
  /** The finding's `rule`. */
  rule: string;
  /** Why it's accepted. */
  note: string;
  /** When it lapses and the finding counts again. */
  until: Date;
  acked_at: Date;
  /** `user:<id>` or `ops_token:<id>`. */
  acked_by: string;
}

export const opsSecurityScanAckTable = sqliteTable(
  "ops_security_scan_ack",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    kind: text("kind", { enum: opsSecurityScanKinds }).notNull(),
    target: text("target").notNull(),
    rule: text("rule").notNull(),
    note: text("note").notNull(),
    until: integer("until", { mode: "timestamp" }).notNull(),
    acked_at: integer("acked_at", { mode: "timestamp" }).notNull(),
    acked_by: text("acked_by").notNull(),
  },
  (t) => [uniqueIndex("ops_security_scan_ack_kind_target_rule_idx").on(t.kind, t.target, t.rule)],
);

export type OpsSecurityScanAckEntityTest = Expect<
  Equal<OpsSecurityScanAckEntity, typeof opsSecurityScanAckTable.$inferSelect>
>;

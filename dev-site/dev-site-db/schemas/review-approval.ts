import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";

/**
 * The reviewer's approval of a branch's review to land: the head commit the
 * Review page showed when they approved. Land merges only when the branch's
 * head is still that commit, so anything committed after the approval needs
 * another one. One row per narrative, replaced on each approval.
 */
export interface ReviewApprovalEntity {
  /** The narrative's key: the branch, or `<submodule path>:<branch>` for a submodule's. */
  branch: string;
  /** The branch's head commit (full sha) the reviewer approved. */
  head: string;
  approved_at: Date;
}

export const reviewApprovalTable = sqliteTable("review_approval", {
  branch: text("branch").primaryKey(),
  head: text("head").notNull(),
  approved_at: integer("approved_at", { mode: "timestamp_ms" }).notNull(),
});

/** Compile-time check that `ReviewApprovalEntity` matches the table. */
export type ReviewApprovalEntityTest = Expect<Equal<ReviewApprovalEntity, typeof reviewApprovalTable.$inferSelect>>;

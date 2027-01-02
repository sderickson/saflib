import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";

/**
 * Unused: landing a branch is its approval now. It stays until a later release
 * drops it, as the release before this one still reads it.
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

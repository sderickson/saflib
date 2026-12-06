import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";

/**
 * A reviewer's comment on one bundle (feature, fix, refactoring or chore)
 * of a branch's review narrative. Kept apart from the narrative, which the
 * author replaces as a whole, so comments outlive rewrites of it.
 */
export interface ReviewCommentEntity {
  id: string;
  /** The narrative's key: the branch, or `<submodule path>:<branch>` for a submodule's. */
  branch: string;
  /** The bundle's slug. */
  bundle: string;
  /** Markdown. */
  body: string;
  created_at: Date;
}

export const reviewCommentTable = sqliteTable(
  "review_comment",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    branch: text("branch").notNull(),
    bundle: text("bundle").notNull(),
    body: text("body").notNull(),
    created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("review_comment_branch_idx").on(t.branch)],
);

/** Compile-time check that `ReviewCommentEntity` matches the table. */
export type ReviewCommentEntityTest = Expect<Equal<ReviewCommentEntity, typeof reviewCommentTable.$inferSelect>>;

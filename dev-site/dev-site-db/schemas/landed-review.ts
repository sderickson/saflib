import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Equal, Expect } from "@saflib/drizzle";
import type { ReviewNarrativeDocument } from "./review-narratives.ts";

/** An answer as it stood when the branch landed. */
export interface LandedAnswer {
  /** The bundle's slug. */
  bundle: string;
  /** The question's id within the bundle. */
  question: string;
  choice: string | null;
  text: string | null;
  /** Hash of the question as it was when answered. */
  question_hash: string;
  /** ISO 8601. */
  answered_at: string;
}

/** A comment as it stood when the branch landed. */
export interface LandedComment {
  id: string;
  /** The bundle's slug. */
  bundle: string;
  /** Markdown. */
  body: string;
  /** ISO 8601. */
  created_at: string;
}

/** The approval the branch landed with, when that was given apart from landing it. */
export interface LandedApproval {
  /** The head commit (full sha) the reviewer approved, from before the squash. */
  head: string;
  /** ISO 8601. */
  approved_at: string;
}

/**
 * What was said in a branch's review, kept under the merge commit that landed
 * it. The narrative, answers and comments of a branch are stored by its name,
 * which a later branch can take; this copy is never changed.
 */
export interface LandedReviewEntity {
  /** The repository as requests name it (`saflib`, `@shop`); empty for the dev site's own. */
  repo: string;
  /** The merge commit (full sha) on the main branch. */
  merge: string;
  /** The branch that was reviewed. */
  branch: string;
  /** The notes, listing the commits that landed. */
  document: ReviewNarrativeDocument;
  answers: LandedAnswer[];
  comments: LandedComment[];
  /** Unused, and null for new ones. It stays until a later release drops it. */
  approval: LandedApproval | null;
  saved_at: Date;
}

export const landedReviewTable = sqliteTable(
  "landed_review",
  {
    repo: text("repo").notNull(),
    merge: text("merge").notNull(),
    branch: text("branch").notNull(),
    document: text("document_json", { mode: "json" }).$type<ReviewNarrativeDocument>().notNull(),
    answers: text("answers_json", { mode: "json" }).$type<LandedAnswer[]>().notNull(),
    comments: text("comments_json", { mode: "json" }).$type<LandedComment[]>().notNull(),
    approval: text("approval_json", { mode: "json" }).$type<LandedApproval>(),
    saved_at: integer("saved_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.repo, t.merge] })],
);

/** Compile-time check that `LandedReviewEntity` matches the table. */
export type LandedReviewEntityTest = Expect<Equal<LandedReviewEntity, typeof landedReviewTable.$inferSelect>>;

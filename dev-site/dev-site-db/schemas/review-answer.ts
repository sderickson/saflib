import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";

/**
 * The reviewer's answer to one question in a branch's review narrative. Kept
 * apart from the narrative (which the author replaces as a whole), keyed by
 * the question's place in it.
 */
export interface ReviewAnswerEntity {
  branch: string;
  /** The bundle's slug. */
  bundle: string;
  /** The question's id within the bundle. */
  question: string;
  /** The chosen option's id, for a multiple-choice question. */
  choice: string | null;
  /** Free text: the answer to a free-form question, or a note with a choice. */
  text: string | null;
  /** Hash of the question as it was when answered; differs once the author changes it. */
  question_hash: string;
  answered_at: Date;
}

export const reviewAnswerTable = sqliteTable(
  "review_answer",
  {
    branch: text("branch").notNull(),
    bundle: text("bundle").notNull(),
    question: text("question").notNull(),
    choice: text("choice"),
    text: text("text"),
    question_hash: text("question_hash").notNull(),
    answered_at: integer("answered_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.branch, t.bundle, t.question] })],
);

/** Compile-time check that `ReviewAnswerEntity` matches the table. */
export type ReviewAnswerEntityTest = Expect<Equal<ReviewAnswerEntity, typeof reviewAnswerTable.$inferSelect>>;

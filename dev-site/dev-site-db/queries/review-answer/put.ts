import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, eq } from "drizzle-orm";
import { devSiteDbManager } from "../../instances.ts";
import { reviewAnswerTable, type ReviewAnswerEntity } from "../../schemas/review-answer.ts";

/** One reviewer answer to save; a null choice and text clears it. */
export interface PutReviewAnswerParams {
  branch: string;
  bundle: string;
  question: string;
  choice: string | null;
  text: string | null;
  question_hash: string;
  answered_at?: Date;
}

/**
 * Save the reviewer's answer to one question, replacing any earlier one.
 * With neither a choice nor text, clears it instead (returns null).
 */
export const putReviewAnswer = queryWrapper(
  async (dbKey: DbKey, params: PutReviewAnswerParams): Promise<ReturnsError<ReviewAnswerEntity | null, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    if (params.choice === null && params.text === null) {
      await db
        .delete(reviewAnswerTable)
        .where(
          and(
            eq(reviewAnswerTable.branch, params.branch),
            eq(reviewAnswerTable.bundle, params.bundle),
            eq(reviewAnswerTable.question, params.question),
          ),
        );
      return { result: null };
    }
    const row = { ...params, answered_at: params.answered_at ?? new Date() };
    const [saved] = await db
      .insert(reviewAnswerTable)
      .values(row)
      .onConflictDoUpdate({
        target: [reviewAnswerTable.branch, reviewAnswerTable.bundle, reviewAnswerTable.question],
        set: { choice: row.choice, text: row.text, question_hash: row.question_hash, answered_at: row.answered_at },
      })
      .returning();
    return { result: saved! };
  },
);

import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { devSiteDbManager } from "../../instances.ts";
import { reviewAnswerTable, type ReviewAnswerEntity } from "../../schemas/review-answer.ts";

/** Every answer the reviewer has given on a branch. */
export const listReviewAnswers = queryWrapper(
  async (dbKey: DbKey, params: { branch: string }): Promise<ReturnsError<ReviewAnswerEntity[], never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const rows = await db.select().from(reviewAnswerTable).where(eq(reviewAnswerTable.branch, params.branch));
    return { result: rows };
  },
);

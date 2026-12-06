import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { and, eq } from "drizzle-orm";
import { devSiteDbManager } from "../../instances.ts";
import { ReviewCommentNotFoundError } from "../../errors.ts";
import { reviewCommentTable, type ReviewCommentEntity } from "../../schemas/review-comment.ts";

/** Delete one comment on a branch's review narrative; returns it. */
export const deleteReviewComment = queryWrapper(
  async (
    dbKey: DbKey,
    params: { branch: string; id: string },
  ): Promise<ReturnsError<ReviewCommentEntity, ReviewCommentNotFoundError>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const [row] = await db
      .delete(reviewCommentTable)
      .where(and(eq(reviewCommentTable.branch, params.branch), eq(reviewCommentTable.id, params.id)))
      .returning();
    if (!row) return { error: new ReviewCommentNotFoundError(`No comment ${params.id} on ${params.branch}`) };
    return { result: row };
  },
);

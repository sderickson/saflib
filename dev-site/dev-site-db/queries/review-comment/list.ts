import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { asc, eq } from "drizzle-orm";
import { devSiteDbManager } from "../../instances.ts";
import { reviewCommentTable, type ReviewCommentEntity } from "../../schemas/review-comment.ts";

/** Every comment on a branch's review narrative (by its key), oldest first. */
export const listReviewComments = queryWrapper(
  async (dbKey: DbKey, params: { branch: string }): Promise<ReturnsError<ReviewCommentEntity[], never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const rows = await db
      .select()
      .from(reviewCommentTable)
      .where(eq(reviewCommentTable.branch, params.branch))
      .orderBy(asc(reviewCommentTable.created_at), asc(reviewCommentTable.id));
    return { result: rows };
  },
);

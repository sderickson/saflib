import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { devSiteDbManager } from "../../instances.ts";
import { reviewCommentTable, type ReviewCommentEntity } from "../../schemas/review-comment.ts";

/** A comment to add: the narrative's key, the bundle's slug, and the markdown. */
export type CreateReviewCommentParams = Pick<ReviewCommentEntity, "branch" | "bundle" | "body"> & { created_at?: Date };

/** Add a reviewer's comment on one bundle of a branch's review narrative. */
export const createReviewComment = queryWrapper(
  async (dbKey: DbKey, params: CreateReviewCommentParams): Promise<ReturnsError<ReviewCommentEntity, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const [row] = await db
      .insert(reviewCommentTable)
      .values({ ...params, created_at: params.created_at ?? new Date() })
      .returning();
    return { result: row! };
  },
);

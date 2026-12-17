import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { devSiteDbManager } from "../../instances.ts";
import { reviewApprovalTable, type ReviewApprovalEntity } from "../../schemas/review-approval.ts";

/** An approval to save; a null head withdraws the branch's approval. */
export interface PutReviewApprovalParams {
  /** The narrative's key: the branch, or `<submodule path>:<branch>`. */
  branch: string;
  /** The full sha of the head the reviewer approved, or null to withdraw. */
  head: string | null;
  approved_at?: Date;
}

/**
 * Save the reviewer's approval of a branch at a head, replacing any earlier
 * one. With a null head, withdraws it instead (returns null).
 */
export const putReviewApproval = queryWrapper(
  async (dbKey: DbKey, params: PutReviewApprovalParams): Promise<ReturnsError<ReviewApprovalEntity | null, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    if (params.head === null) {
      await db.delete(reviewApprovalTable).where(eq(reviewApprovalTable.branch, params.branch));
      return { result: null };
    }
    const row = { branch: params.branch, head: params.head, approved_at: params.approved_at ?? new Date() };
    const [saved] = await db
      .insert(reviewApprovalTable)
      .values(row)
      .onConflictDoUpdate({ target: reviewApprovalTable.branch, set: { head: row.head, approved_at: row.approved_at } })
      .returning();
    return { result: saved! };
  },
);

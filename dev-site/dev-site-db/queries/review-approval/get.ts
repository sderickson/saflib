import { eq } from "drizzle-orm";
import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { devSiteDbManager } from "../../instances.ts";
import { reviewApprovalTable, type ReviewApprovalEntity } from "../../schemas/review-approval.ts";

/** The branch's approval (by narrative key), or undefined if it has none. */
export const getReviewApproval = queryWrapper(
  async (dbKey: DbKey, branch: string): Promise<ReturnsError<ReviewApprovalEntity | undefined, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const row = await db.query.reviewApprovalTable.findFirst({ where: eq(reviewApprovalTable.branch, branch) });
    return { result: row };
  },
);

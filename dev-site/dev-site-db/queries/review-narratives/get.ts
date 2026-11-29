import { eq } from "drizzle-orm";
import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { devSiteDbManager } from "../../instances.ts";
import { reviewNarrativesTable, type ReviewNarrativeEntity } from "../../schemas/review-narratives.ts";

/** The narrative for a branch, or undefined. */
export const getReviewNarrative = queryWrapper(
  async (dbKey: DbKey, branch: string): Promise<ReturnsError<ReviewNarrativeEntity | undefined, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const row = await db.query.reviewNarrativesTable.findFirst({ where: eq(reviewNarrativesTable.branch, branch) });
    return { result: row };
  },
);

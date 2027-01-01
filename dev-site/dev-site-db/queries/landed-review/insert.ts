import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { devSiteDbManager } from "../../instances.ts";
import { landedReviewTable, type LandedReviewEntity } from "../../schemas/landed-review.ts";

/** What to keep about a landed branch's review. */
export type InsertLandedReviewParams = Omit<LandedReviewEntity, "saved_at"> & { saved_at?: Date };

/** Save a landed branch's review. One already saved for the merge is kept as it is. */
export const insertLandedReview = queryWrapper(
  async (dbKey: DbKey, params: InsertLandedReviewParams): Promise<ReturnsError<null, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    await db
      .insert(landedReviewTable)
      .values({ ...params, saved_at: params.saved_at ?? new Date() })
      .onConflictDoNothing();
    return { result: null };
  },
);

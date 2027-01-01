import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { eq } from "drizzle-orm";
import { devSiteDbManager } from "../../instances.ts";
import { landedReviewTable, type LandedReviewEntity } from "../../schemas/landed-review.ts";

/** Every review saved when a branch of the repository landed (empty `repo` for the dev site's own). */
export const listLandedReviews = queryWrapper(
  async (dbKey: DbKey, params: { repo: string }): Promise<ReturnsError<LandedReviewEntity[], never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    return { result: await db.select().from(landedReviewTable).where(eq(landedReviewTable.repo, params.repo)) };
  },
);

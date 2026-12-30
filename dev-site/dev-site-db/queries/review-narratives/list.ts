import { desc } from "drizzle-orm";
import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { devSiteDbManager } from "../../instances.ts";
import { reviewNarrativesTable, type ReviewNarrativeEntity } from "../../schemas/review-narratives.ts";

/** Every branch's narrative, the latest written first. */
export const listReviewNarratives = queryWrapper(
  async (dbKey: DbKey): Promise<ReturnsError<ReviewNarrativeEntity[], never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    return { result: await db.query.reviewNarrativesTable.findMany({ orderBy: desc(reviewNarrativesTable.updated_at) }) };
  },
);

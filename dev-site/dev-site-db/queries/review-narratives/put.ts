import { queryWrapper, type DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import { devSiteDbManager } from "../../instances.ts";
import { reviewNarrativesTable, type ReviewNarrativeDocument, type ReviewNarrativeEntity } from "../../schemas/review-narratives.ts";

/** Replace a branch's narrative. */
export const putReviewNarrative = queryWrapper(
  async (
    dbKey: DbKey,
    params: { branch: string; base: string; document: ReviewNarrativeDocument; now?: Date },
  ): Promise<ReturnsError<ReviewNarrativeEntity, never>> => {
    const db = devSiteDbManager.get(dbKey)!;
    const row = { branch: params.branch, base: params.base, document: params.document, updated_at: params.now ?? new Date() };
    const [saved] = await db
      .insert(reviewNarrativesTable)
      .values(row)
      .onConflictDoUpdate({ target: reviewNarrativesTable.branch, set: { base: row.base, document: row.document, updated_at: row.updated_at } })
      .returning();
    return { result: saved! };
  },
);

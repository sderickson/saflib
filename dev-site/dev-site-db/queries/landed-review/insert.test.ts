import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { landedReviewTable } from "../../schemas/landed-review.ts";
import { insertLandedReview } from "./insert.ts";

const review = { repo: "", merge: "m1", branch: "b", document: { title: "First", overview: "", bundles: [] }, answers: [], comments: [], approval: null };

describe("insertLandedReview", () => {
  let dbKey: DbKey;

  beforeAll(() => {
    dbKey = devSiteDbManager.connect();
  });

  afterAll(() => {
    devSiteDbManager.disconnect(dbKey);
  });

  beforeEach(() => {
    devSiteDbManager.clearAllTablesForTests(dbKey);
  });

  it("keeps the first one saved for a merge, and each repository's own", async () => {
    await insertLandedReview(dbKey, review);
    await insertLandedReview(dbKey, { ...review, branch: "later", document: { ...review.document, title: "Second" } });
    await insertLandedReview(dbKey, { ...review, repo: "@shop", approval: { head: "h", approved_at: "2026-01-01T00:00:00.000Z" } });
    const rows = await devSiteDbManager.get(dbKey)!.select().from(landedReviewTable);
    expect(rows.map((r) => [r.repo, r.branch, r.document.title, r.approval?.head ?? null])).toEqual([
      ["", "b", "First", null],
      ["@shop", "b", "First", "h"],
    ]);
    expect(rows[0]!.saved_at).toBeInstanceOf(Date);
  });
});

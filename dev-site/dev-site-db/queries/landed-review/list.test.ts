import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { insertLandedReview } from "./insert.ts";
import { listLandedReviews } from "./list.ts";

describe("listLandedReviews", () => {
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

  it("lists one repository's", async () => {
    const review = { branch: "b", document: { title: "T", overview: "", bundles: [] }, answers: [], comments: [], approval: null };
    await insertLandedReview(dbKey, { ...review, repo: "", merge: "m1" });
    await insertLandedReview(dbKey, { ...review, repo: "@shop", merge: "m2" });
    expect((await listLandedReviews(dbKey, { repo: "" })).result!.map((r) => r.merge)).toEqual(["m1"]);
    expect((await listLandedReviews(dbKey, { repo: "@shop" })).result!.map((r) => r.merge)).toEqual(["m2"]);
  });
});

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { createReviewComment } from "./create.ts";
import { listReviewComments } from "./list.ts";

describe("listReviewComments", () => {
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

  it("lists one branch's comments, oldest first", async () => {
    await createReviewComment(dbKey, { branch: "b", bundle: "x", body: "second", created_at: new Date(2000) });
    await createReviewComment(dbKey, { branch: "b", bundle: "y", body: "first", created_at: new Date(1000) });
    await createReviewComment(dbKey, { branch: "lib:b", bundle: "x", body: "other repo" });
    const { result } = await listReviewComments(dbKey, { branch: "b" });
    expect(result!.map((c) => c.body)).toEqual(["first", "second"]);
  });
});

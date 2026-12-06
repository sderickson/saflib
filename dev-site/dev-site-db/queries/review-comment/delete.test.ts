import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { ReviewCommentNotFoundError } from "../../errors.ts";
import { createReviewComment } from "./create.ts";
import { deleteReviewComment } from "./delete.ts";
import { listReviewComments } from "./list.ts";

describe("deleteReviewComment", () => {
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

  it("deletes the comment", async () => {
    const { result: c } = await createReviewComment(dbKey, { branch: "b", bundle: "x", body: "hi" });
    expect((await deleteReviewComment(dbKey, { branch: "b", id: c!.id })).result?.body).toBe("hi");
    expect((await listReviewComments(dbKey, { branch: "b" })).result).toEqual([]);
  });

  it("is an error for another branch's comment or an unknown id", async () => {
    const { result: c } = await createReviewComment(dbKey, { branch: "b", bundle: "x", body: "hi" });
    expect((await deleteReviewComment(dbKey, { branch: "other", id: c!.id })).error).toBeInstanceOf(ReviewCommentNotFoundError);
    expect((await deleteReviewComment(dbKey, { branch: "b", id: "nope" })).error).toBeInstanceOf(ReviewCommentNotFoundError);
  });
});

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { putReviewApproval } from "./put.ts";
import { getReviewApproval } from "./get.ts";

describe("putReviewApproval", () => {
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

  it("approves a head, replaces it with a later one, and withdraws it", async () => {
    expect((await getReviewApproval(dbKey, "b")).result).toBeUndefined();
    await putReviewApproval(dbKey, { branch: "b", head: "aaa" });
    await putReviewApproval(dbKey, { branch: "saflib:b", head: "ccc" });
    await putReviewApproval(dbKey, { branch: "b", head: "bbb" });
    expect((await getReviewApproval(dbKey, "b")).result?.head).toBe("bbb");
    expect((await putReviewApproval(dbKey, { branch: "b", head: null })).result).toBeNull();
    expect((await getReviewApproval(dbKey, "b")).result).toBeUndefined();
    expect((await getReviewApproval(dbKey, "saflib:b")).result?.head).toBe("ccc");
  });
});

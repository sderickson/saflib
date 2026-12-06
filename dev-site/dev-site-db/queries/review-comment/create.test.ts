import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { createReviewComment } from "./create.ts";

describe("createReviewComment", () => {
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

  it("saves a comment with an id and a time", async () => {
    const { result } = await createReviewComment(dbKey, { branch: "b", bundle: "audit", body: "Why two ports?" });
    expect(result).toMatchObject({ branch: "b", bundle: "audit", body: "Why two ports?" });
    expect(result!.id).toBeTruthy();
    expect(result!.created_at).toBeInstanceOf(Date);
  });
});

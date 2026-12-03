import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { putReviewAnswer } from "./put.ts";
import { listReviewAnswers } from "./list.ts";

describe("putReviewAnswer", () => {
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

  const key = { branch: "b", bundle: "audit", question: "seal-mount" };

  it("saves an answer, replaces it, and clears it", async () => {
    const first = await putReviewAnswer(dbKey, { ...key, choice: "always", text: null, question_hash: "h1" });
    expect(first.result).toMatchObject({ choice: "always", text: null, question_hash: "h1" });

    await putReviewAnswer(dbKey, { ...key, choice: "configured", text: "only when set up", question_hash: "h2" });
    const listed = await listReviewAnswers(dbKey, { branch: "b" });
    expect(listed.result).toHaveLength(1);
    expect(listed.result![0]).toMatchObject({ choice: "configured", text: "only when set up", question_hash: "h2" });

    const cleared = await putReviewAnswer(dbKey, { ...key, choice: null, text: null, question_hash: "h2" });
    expect(cleared.result).toBeNull();
    expect((await listReviewAnswers(dbKey, { branch: "b" })).result).toEqual([]);
  });

  it("keeps branches apart", async () => {
    await putReviewAnswer(dbKey, { ...key, choice: "always", text: null, question_hash: "h" });
    await putReviewAnswer(dbKey, { ...key, branch: "other", choice: null, text: "hm", question_hash: "h" });
    expect((await listReviewAnswers(dbKey, { branch: "b" })).result!.map((a) => a.choice)).toEqual(["always"]);
  });
});

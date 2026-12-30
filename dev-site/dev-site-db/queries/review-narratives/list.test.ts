import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDbManager } from "../../instances.ts";
import { listReviewNarratives } from "./list.ts";
import { putReviewNarrative } from "./put.ts";

describe("listReviewNarratives", () => {
  let dbKey: DbKey;

  beforeAll(() => {
    dbKey = devSiteDbManager.connect();
  });

  afterAll(() => {
    devSiteDbManager.disconnect(dbKey);
  });

  it("lists every branch's, the latest written first", async () => {
    const document = { title: "T", overview: "", bundles: [] };
    await putReviewNarrative(dbKey, { branch: "older", base: "main", document, now: new Date(1000) });
    await putReviewNarrative(dbKey, { branch: "@shop:newer", base: "main", document, now: new Date(2000) });
    const { result } = await listReviewNarratives(dbKey);
    expect(result!.map(({ branch }) => branch)).toEqual(["@shop:newer", "older"]);
  });
});

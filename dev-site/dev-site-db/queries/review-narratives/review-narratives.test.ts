import { describe, expect, it } from "vitest";
import { throwError } from "@saflib/utils";
import { devSiteDb } from "../../instances.ts";
import { getReviewNarrative } from "./get.ts";
import { putReviewNarrative } from "./put.ts";

describe("review narratives", () => {
  it("stores one narrative per branch, replacing it on update", async () => {
    const dbKey = devSiteDb.connect();
    expect(await throwError(getReviewNarrative(dbKey, "feature"))).toBeUndefined();
    const doc = { title: "T", overview: "Why", bundles: [{ slug: "a", kind: "feature" as const, title: "A", summary: "", commits: ["abc"] }] };
    await throwError(putReviewNarrative(dbKey, { branch: "feature", base: "main", document: doc }));
    await throwError(putReviewNarrative(dbKey, { branch: "feature", base: "main", document: { ...doc, title: "T2" } }));
    expect((await throwError(getReviewNarrative(dbKey, "feature")))!.document.title).toBe("T2");
  });
});

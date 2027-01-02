import { describe, expect, it } from "vitest";
import type { ReviewItem } from "@saflib/review/branch/types";
import { bundleItems } from "./bundle-items.ts";

const item = (id: string, package_name: string, commits: string[]) => ({ id, package_name, commits }) as unknown as ReviewItem;

describe("bundleItems", () => {
  it("lists what the commits changed, a doc shared by several packages once", () => {
    const shared = (pkg: string) => item("doc:shared:feat/docs/a.md", pkg, ["c1"]);
    const items = bundleItems(
      [
        { items: [item("export:@x/a:f", "@x/a", ["c1"]), shared("@x/a"), item("export:@x/a:g", "@x/a", ["c2"])] },
        { items: [shared("@x/b")] },
      ],
      ["c1"],
    );
    expect(items.map((i) => [i.id, i.package_name])).toEqual([
      ["export:@x/a:f", "@x/a"],
      ["doc:shared:feat/docs/a.md", "@x/a"],
    ]);
  });
});

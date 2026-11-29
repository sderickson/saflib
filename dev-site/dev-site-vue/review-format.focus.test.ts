import { describe, expect, it } from "vitest";
import { focusDiff, lineDiff } from "./review-format.ts";

describe("focusDiff", () => {
  const before = ["# Ops", "", "Intro.", "", "- `HealthPill`: old", "", "Middle.", "", "", "", "", "- `TrafficChip`: old", "", "End."].join("\n");
  const after = before.replace("`HealthPill`: old", "`HealthPill`: new").replace("`TrafficChip`: old", "`TrafficChip`: new");

  it("keeps only the changed passages that mention the term", () => {
    const out = focusDiff(lineDiff(before, after), "HealthPill");
    const changed = out.filter((l) => l.kind === "add" || l.kind === "del").map((l) => l.text);
    expect(changed).toEqual(["- `HealthPill`: old", "- `HealthPill`: new"]);
    expect(out.some((l) => l.text.includes("TrafficChip"))).toBe(false);
    expect(out[out.length - 1]!.kind).toBe("gap");
  });

  it("is empty when no changed passage mentions it", () => {
    expect(focusDiff(lineDiff(before, after), "OpsOverview")).toEqual([]);
  });
});

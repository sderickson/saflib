import { describe, expect, it } from "vitest";
import { timeAgo } from "./ops-table.ts";

describe("timeAgo", () => {
  const now = Date.parse("2026-01-10T12:00:00Z");
  it.each([
    ["2026-01-10T11:59:30Z", "just now"],
    ["2026-01-10T11:59:00Z", "1 minute ago"],
    ["2026-01-10T09:00:00Z", "3 hours ago"],
    ["2026-01-04T12:00:00Z", "6 days ago"],
    ["2026-01-10T12:00:05Z", "just now"],
  ])("%s is %s", (iso, expected) => {
    expect(timeAgo(iso, now)).toBe(expected);
  });
});

import { describe, expect, it } from "vitest";
import {
  isLabelledDay,
  parseTrendRows,
  trendLevel,
  trendsDays,
  trendsGridSql,
  trendsRangeStart,
} from "./analytics-trends-grid.ts";

describe("trendsRangeStart / trendsDays", () => {
  it("starts at local midnight and covers today as the last day", () => {
    const now = new Date(2026, 11, 16, 10, 30);
    const start = trendsRangeStart(now, 7);
    expect(start).toEqual(new Date(2026, 11, 10));
    const days = trendsDays(start, 7);
    expect(days).toHaveLength(7);
    expect(days[6]).toEqual(new Date(2026, 11, 16));
  });
});

describe("trendsGridSql", () => {
  it("buckets product events into days from the start", () => {
    const sql = trendsGridSql(new Date(86_400_000 * 10));
    expect(sql).toContain("FROM product_event");
    expect(sql).toContain("WHERE ts >= 864000000");
    expect(sql).toContain("/ 86400000");
  });
});

describe("parseTrendRows", () => {
  it("fills every day, zero where nothing happened", () => {
    const rows = parseTrendRows(
      ["event", "total", "days"],
      [
        ["packet_create", 5, "0:2,3:3"],
        ["matter_delete", 1, "6:1"],
      ],
      7,
    );
    expect(rows).toEqual([
      { event: "packet_create", total: 5, counts: [2, 0, 0, 3, 0, 0, 0] },
      { event: "matter_delete", total: 1, counts: [0, 0, 0, 0, 0, 0, 1] },
    ]);
  });

  it("ignores days outside the range", () => {
    const [row] = parseTrendRows(["event", "total", "days"], [["x", 3, "-1:1,2:1,9:1"]], 3);
    expect(row!.counts).toEqual([0, 0, 1]);
  });
});

describe("trendLevel", () => {
  it("is 0 for no events and the top level for the busiest day", () => {
    expect(trendLevel(0, 10)).toBe(0);
    expect(trendLevel(10, 10)).toBe(4);
  });

  it("shows a quiet day next to a spike", () => {
    expect(trendLevel(1, 1000)).toBe(1);
  });
});

describe("isLabelledDay", () => {
  it("labels every day in a week", () => {
    expect(isLabelledDay(new Date(2026, 11, 16), 3, 7)).toBe(true);
  });

  it("labels Mondays in longer ranges", () => {
    expect(isLabelledDay(new Date(2026, 11, 14), 5, 30)).toBe(true); // Monday
    expect(isLabelledDay(new Date(2026, 11, 15), 6, 30)).toBe(false);
  });

  it("skips the first day's label when a Monday follows closely", () => {
    expect(isLabelledDay(new Date(2026, 11, 12), 0, 30)).toBe(false); // Saturday
    expect(isLabelledDay(new Date(2026, 11, 9), 0, 30)).toBe(true); // Wednesday
  });
});

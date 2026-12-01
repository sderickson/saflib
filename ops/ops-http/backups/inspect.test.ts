import { describe, it, expect } from "vitest";
import { checkVanished } from "./inspect.ts";

const db = (rows: Record<string, number>) => Object.fromEntries(Object.entries(rows).map(([name, n]) => [name, { rows: n }]));

describe("checkVanished", () => {
  it("lets tables swing, appear and disappear while the database keeps most of its rows", () => {
    expect(checkVanished(db({ jobs: 900, migrations: 12 }), db({ jobs: 3, migrations: 12, schedules: 200 }))).toEqual([]);
    expect(checkVanished(db({ events: 1000 }), db({ events: 101 }))).toEqual([]);
  });

  it("flags a database down to 10% of its rows or less", () => {
    expect(checkVanished(db({ events: 1000, migrations: 5 }), db({ events: 95, migrations: 5 }))).toEqual([
      "rows fell from 1,005 to 100 (−90%)",
    ]);
    // A custom threshold.
    expect(checkVanished(db({ events: 1000 }), db({ events: 400 }), 0.5)).toHaveLength(1);
  });

  it("ignores the ratio for small databases but still flags one that emptied or lost its tables", () => {
    expect(checkVanished(db({ t: 50 }), db({ t: 2 }))).toEqual([]);
    expect(checkVanished(db({ t: 50 }), db({ t: 0 }))).toEqual(["now empty (had 50 rows)"]);
    expect(checkVanished(db({ t: 50 }), {})).toEqual(["no tables left (had 50 rows)"]);
  });

  it("has nothing to compare with on the first backup, or after an empty one", () => {
    expect(checkVanished(undefined, db({ t: 0 }))).toEqual([]);
    expect(checkVanished(db({ t: 0 }), db({ t: 0 }))).toEqual([]);
  });
});

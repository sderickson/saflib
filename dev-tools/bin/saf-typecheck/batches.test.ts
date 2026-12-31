import { describe, expect, it } from "vitest";
import { batches, checkInBatches, outOfDate } from "./batches.ts";

const listing = `8:13:09 PM - Projects in this build: 
    * monorepo/tsconfig.json
    * git/tsconfig.json
    * review/tsconfig.json
    * tsconfig.json

8:13:09 PM - Project 'monorepo/tsconfig.json' is up to date because newest input 'monorepo/a.ts' is older than output 'monorepo/tsconfig.tsbuildinfo'

8:13:09 PM - Project 'git/tsconfig.json' is out of date because output file 'git/tsconfig.tsbuildinfo' does not exist

8:13:09 PM - A non-dry build would build project 'git/tsconfig.json'
`;

describe("saf-typecheck", () => {
  it("finds what's out of date, keeping the build's order", () => {
    expect(outOfDate(listing)).toEqual(["git/tsconfig.json", "review/tsconfig.json", "tsconfig.json"]);
  });

  it("splits only a build that's too big for one process", () => {
    const projects = Array.from({ length: 60 }, (_, i) => `p${i}`);
    expect(batches(projects.slice(0, 25))).toEqual([]);
    expect(batches(projects).map((batch) => batch.length)).toEqual([25, 25, 10]);
    expect(batches(projects).flat()).toEqual(projects);
  });

  it("checks a batch that runs out of memory again in halves, in order", () => {
    const projects = Array.from({ length: 30 }, (_, i) => `p${i}`);
    const done: string[] = [];
    const sizes: number[] = [];
    const check = (batch: string[]) => {
      sizes.push(batch.length);
      if (batch.length > 8) return "killed";
      done.push(...batch);
      return null;
    };
    expect(checkInBatches(projects, check)).toBeNull();
    expect(done).toEqual(projects);
    expect(sizes).toEqual([25, 13, 7, 6, 12, 6, 6, 5]);
  });

  it("names a project that's too big by itself", () => {
    const projects = Array.from({ length: 30 }, (_, i) => `p${i}`);
    expect(checkInBatches(projects, (batch) => (batch.includes("p1") ? "killed" : null))).toEqual({ project: "p1", killed: "killed" });
  });
});

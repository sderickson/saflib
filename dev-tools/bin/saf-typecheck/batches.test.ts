import { describe, expect, it } from "vitest";
import { batches, outOfDate } from "./batches.ts";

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
});

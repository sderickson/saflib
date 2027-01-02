import { expect, it } from "vitest";
import { describeUncommitted } from "./uncommitted.ts";

it("names what isn't committed, and says when it's all new", () => {
  expect(describeUncommitted("")).toBeNull();
  expect(describeUncommitted("?? data/forms/\n?? notes.md")).toBe("new files the agent hasn't committed (data/forms/, notes.md)");
  // The first line as it is once the output has been trimmed.
  expect(describeUncommitted("M lib/a.ts\n M lib/b.ts\n?? c.ts")).toBe("changes the agent hasn't committed (lib/a.ts, lib/b.ts, c.ts)");
  expect(describeUncommitted("abcdefg".split("").map((name) => `?? ${name}`).join("\n"))).toBe("new files the agent hasn't committed (a, b, c, d, e and 2 more)");
});

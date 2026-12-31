import { describe, expect, it } from "vitest";
import { parseProposals, triageMessage } from "./proposals.ts";

const targets = [
  { id: "shop", name: "shop", repo: "/src/shop", products: [{ id: "store", name: "Corner Store" }] },
  { id: "saflib", name: "saflib", repo: "/src/saflib", products: [] },
];
const entry = { id: "a", target: "shop", title: "Fix a", message: "Do a.", items: ["store: issue 1"] };
const parse = (value: unknown, before: Parameters<typeof parseProposals>[2] = []) => parseProposals(JSON.stringify(value), targets, before);

describe("parseProposals", () => {
  it("puts saflib's first and the developer's own last, and remembers what was started", () => {
    const first = parse([{ ...entry, id: "me", target: "you" }, entry, { ...entry, id: "lib", target: "saflib" }]);
    if (!("proposals" in first)) throw new Error(first.problem);
    expect(first.proposals.map(({ id, target }) => [id, target])).toEqual([["lib", "saflib"], ["a", "shop"], ["me", null]]);
    first.proposals[1]!.job = "shop-1";
    expect(parse([entry, { ...entry, id: "b" }], first.proposals)).toMatchObject({ proposals: [{ id: "a", job: "shop-1" }, { id: "b", job: null }] });
  });

  it("points out products named to saflib's agent, whose repository is public", () => {
    const names = (message: string, target = "saflib") => {
      const read = parse([{ ...entry, target, message }]);
      return "proposals" in read ? read.proposals[0]!.names : read;
    };
    expect(names("Seen in the corner store and in SHOP.")).toEqual(["shop", "Corner Store", "store"]);
    expect(names("Restored a workshop.")).toEqual([]);
    expect(names("Seen in the Corner Store.", "shop")).toEqual([]);
  });

  it.each([
    [{}, "isn't a JSON array"],
    [[entry, { ...entry, id: "B!" }], 'Entry 2 needs an "id"'],
    [[{ ...entry, message: " " }], 'Entry 1 needs a "message"'],
    [[{ ...entry, title: "x".repeat(201) }], "longer than 200"],
    [[{ ...entry, items: "one" }], 'needs "items"'],
    [[entry, entry], 'Two proposals have the id "a"'],
    [[{ ...entry, target: "elsewhere" }], "It has to be one of: shop, saflib, you."],
  ])("says what's wrong with %j", (value, problem) => {
    expect(parse(value)).toEqual({ problem: expect.stringContaining(problem) });
  });

  it("says when it isn't JSON", () => {
    expect(parseProposals("[{", targets, [])).toEqual({ problem: expect.stringContaining("It isn't JSON") });
  });
});

it("tells the agent where everything is, and what's already being done", () => {
  const message = triageMessage("Look.", targets, [{ id: "shop-1", target: "shop", title: "Fix it" }]);
  expect(message).toContain("- shop: /work/repos/shop, with Corner Store (store in the ops API)");
  expect(message).toContain("- saflib: /work/repo\n");
  expect(message).toContain("- shop-1, on shop: Fix it");
  expect(message.endsWith("Look.")).toBe(true);
  expect(triageMessage("Look.", targets, [])).not.toContain("already");
});

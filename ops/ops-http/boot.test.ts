import { describe, expect, it } from "vitest";
import { markReleasedTicketsDeployed } from "./boot.ts";
import { fakeSupportSource } from "./handlers/support/_fake-source.ts";

describe("markReleasedTicketsDeployed", () => {
  it("hands the release stamp's tickets to support", async () => {
    const fake = fakeSupportSource();
    const tickets = [{ id: "t1", committed_at: "2026-12-14T20:00:00.000Z" }];
    await markReleasedTicketsDeployed(fake.source, { tickets });
    expect(fake.deployed).toEqual(tickets);
  });

  it("does nothing without tickets or support", async () => {
    const fake = fakeSupportSource();
    await markReleasedTicketsDeployed(fake.source, { tickets: [] });
    await markReleasedTicketsDeployed(undefined, { tickets: [{ id: "t1", committed_at: "2026-12-14T20:00:00.000Z" }] });
    expect(fake.deployed).toEqual([]);
  });

  it("only logs when support fails", async () => {
    const fake = fakeSupportSource();
    fake.source.markDeployed = async () => {
      throw new Error("db down");
    };
    await expect(
      markReleasedTicketsDeployed(fake.source, { tickets: [{ id: "t1", committed_at: "2026-12-14T20:00:00.000Z" }] }),
    ).resolves.toBeUndefined();
  });
});

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { vi } from "vitest";
import { listTicketsForUser } from "./list-tickets-for-user.ts";

describe("listTicketsForUser", () => {
  let dbKey: DbKey;
  beforeAll(() => {
    dbKey = supportDbManager.connect();
  });
  afterAll(() => {
    supportDbManager.disconnect(dbKey);
  });
  beforeEach(() => {
    supportDbManager.clearAllTablesForTests(dbKey);
  });

  it("lists only that user's tickets, most recently updated first", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-01T00:00:00Z") });
    const { ticket: older } = await fileTestTicket(dbKey, { userId: "u1", subject: "older" });
    vi.setSystemTime(new Date("2026-12-02T00:00:00Z"));
    const { ticket: newer } = await fileTestTicket(dbKey, { userId: "u1", subject: "newer" });
    await fileTestTicket(dbKey, { userId: "u2" });
    vi.useRealTimers();
    const { result } = await listTicketsForUser(dbKey, "u1");
    expect(result?.map((t) => t.id)).toEqual([newer.id, older.id]);
  });
});

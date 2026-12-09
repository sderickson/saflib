import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { vi } from "vitest";
import { addMessage } from "./add-message.ts";
import { listMessages } from "./list-messages.ts";

describe("listMessages", () => {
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

  it("lists a ticket's messages, oldest first", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-01T00:00:00Z") });
    const { ticket, message: first } = await fileTestTicket(dbKey);
    await fileTestTicket(dbKey);
    vi.setSystemTime(new Date("2026-12-01T00:01:00Z"));
    const { result: reply } = await addMessage(dbKey, { ticketId: ticket.id, authorKind: "staff", authorUserId: "a", body: "Hi", status: "waiting_on_user" });
    vi.useRealTimers();
    const { result } = await listMessages(dbKey, ticket.id);
    expect(result?.map((m) => m.id)).toEqual([first.id, reply!.message.id]);
  });
});

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportDbManager } from "#instances.ts";
import { supportContextTable } from "#schemas/support-context.ts";
import { supportTicketTable } from "#schemas/support-ticket.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";

describe("createTicket", () => {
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

  it("creates an open ticket with its first message and context", async () => {
    const { ticket, message } = await fileTestTicket(dbKey, {
      userId: "user-9",
      emailUpdates: false,
      context: { defaults: { locale: "en-US" }, product: { recordId: "r1" } },
    });
    expect(ticket).toMatchObject({
      user_id: "user-9",
      status: "open",
      email_updates: false,
      assignee_user_id: null,
      closed_by: null,
      last_staff_message_at: null,
    });
    expect(ticket.last_user_message_at).toEqual(ticket.created_at);
    expect(message).toMatchObject({
      ticket_id: ticket.id,
      author_kind: "user",
      author_user_id: "user-9",
      body: "The download button does nothing.",
    });
    const db = supportDbManager.get(dbKey)!;
    const context = db.select().from(supportContextTable).where(eq(supportContextTable.ticket_id, ticket.id)).all();
    expect(context).toHaveLength(1);
    expect(context[0]).toMatchObject({ defaults: { locale: "en-US" }, product: { recordId: "r1" } });
  });

  it("numbers tickets after the highest one with the same prefix", async () => {
    const db = supportDbManager.get(dbKey)!;
    const now = new Date();
    const existing = (id: string) =>
      db.insert(supportTicketTable)
        .values({ id, user_id: "user-1", subject: "s", status: "open", email_updates: true, created_at: now, updated_at: now })
        .run();
    // A random id from before numbering doesn't count.
    existing("7CX9zP7MiRJD");
    const first = await fileTestTicket(dbKey, { idPrefix: "DESK" });
    const second = await fileTestTicket(dbKey, { idPrefix: "DESK" });
    expect([first.ticket.id, second.ticket.id]).toEqual(["DESK-1", "DESK-2"]);

    // Another prefix, or none, is numbered separately.
    expect((await fileTestTicket(dbKey, { idPrefix: "DESKTOP" })).ticket.id).toBe("DESKTOP-1");
    expect((await fileTestTicket(dbKey)).ticket.id).toBe("1");
    expect((await fileTestTicket(dbKey)).ticket.id).toBe("2");

    // Numbering goes on from the highest, not the count.
    existing("DESK-10");
    expect((await fileTestTicket(dbKey, { idPrefix: "DESK" })).ticket.id).toBe("DESK-11");
  });
});

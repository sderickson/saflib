import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportDbManager } from "#instances.ts";
import { supportContextTable } from "#schemas/support-context.ts";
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
});

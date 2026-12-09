import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import { addMessage } from "./add-message.ts";
import { updateTicket } from "../support-ticket/update-ticket.ts";

describe("addMessage", () => {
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

  it("records a staff reply and moves the ticket to waiting_on_user", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, ticket.id, { reminder_sent_at: new Date() });
    const { result } = await addMessage(dbKey, {
      ticketId: ticket.id,
      authorKind: "staff",
      authorUserId: "admin-1",
      body: "Try again now?",
      status: "waiting_on_user",
    });
    expect(result!.message).toMatchObject({ ticket_id: ticket.id, author_kind: "staff", body: "Try again now?" });
    expect(result!.ticket).toMatchObject({ status: "waiting_on_user", closed_by: null, reminder_sent_at: null });
    expect(result!.ticket.last_staff_message_at).toEqual(result!.message.created_at);
  });

  it("reopens a closed ticket on a user reply", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, ticket.id, { status: "closed", closed_by: "auto" });
    const { result } = await addMessage(dbKey, {
      ticketId: ticket.id,
      authorKind: "user",
      authorUserId: "user-1",
      body: "Still broken.",
      status: "open",
    });
    expect(result!.ticket).toMatchObject({ status: "open", closed_by: null });
    expect(result!.ticket.last_user_message_at).toEqual(result!.message.created_at);
  });

  it("records who closed it when a message closes the ticket", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const staff = await addMessage(dbKey, { ticketId: ticket.id, authorKind: "staff", authorUserId: "a", body: "Done.", status: "closed" });
    expect(staff.result!.ticket.closed_by).toBe("staff");
    const user = await addMessage(dbKey, { ticketId: ticket.id, authorKind: "user", authorUserId: "user-1", body: "Thanks!", status: "closed" });
    expect(user.result!.ticket.closed_by).toBe("user");
  });

  it("returns SupportTicketNotFoundError for an unknown ticket", async () => {
    const { error } = await addMessage(dbKey, { ticketId: "nope", authorKind: "user", authorUserId: "u", body: "hi", status: "open" });
    expect(error).toBeInstanceOf(SupportTicketNotFoundError);
  });
});

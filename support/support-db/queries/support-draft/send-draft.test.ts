import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportDraftNotFoundError } from "#errors.ts";
import { createDraft } from "./create-draft.ts";
import { sendDraft } from "./send-draft.ts";

describe("sendDraft", () => {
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

  it("sends the edited draft as a staff reply and marks it sent", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result: draft } = await createDraft(dbKey, { ticketId: ticket.id, body: "Draft", notes: null, author: "ops_token:t", authorLabel: "agent" });
    const { result } = await sendDraft(dbKey, { ticketId: ticket.id, draftId: draft!.id, body: "Edited", staffUserId: "admin-1", status: "waiting_on_user" });
    expect(result!.message).toMatchObject({ author_kind: "staff", author_user_id: "admin-1", body: "Edited" });
    expect(result!.ticket).toMatchObject({ status: "waiting_on_user", closed_by: null });
    expect(result!.draft).toMatchObject({ status: "sent", body: "Edited", sent_message_id: result!.message.id });
  });

  it("records staff as closer when sending closes it", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result: draft } = await createDraft(dbKey, { ticketId: ticket.id, body: "Done", notes: null, author: "user:a", authorLabel: null });
    const { result } = await sendDraft(dbKey, { ticketId: ticket.id, draftId: draft!.id, body: "Done", staffUserId: "a", status: "closed" });
    expect(result!.ticket).toMatchObject({ status: "closed", closed_by: "staff" });
  });

  it("returns SupportDraftNotFoundError for a sent draft or another ticket's draft", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { ticket: other } = await fileTestTicket(dbKey);
    const { result: draft } = await createDraft(dbKey, { ticketId: ticket.id, body: "x", notes: null, author: "user:a", authorLabel: null });
    const wrongTicket = await sendDraft(dbKey, { ticketId: other.id, draftId: draft!.id, body: "x", staffUserId: "a", status: "open" });
    expect(wrongTicket.error).toBeInstanceOf(SupportDraftNotFoundError);
    await sendDraft(dbKey, { ticketId: ticket.id, draftId: draft!.id, body: "x", staffUserId: "a", status: "open" });
    const again = await sendDraft(dbKey, { ticketId: ticket.id, draftId: draft!.id, body: "x", staffUserId: "a", status: "open" });
    expect(again.error).toBeInstanceOf(SupportDraftNotFoundError);
  });
});

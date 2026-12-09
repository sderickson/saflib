import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import { createDraft } from "./create-draft.ts";

describe("createDraft", () => {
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

  it("adds a pending draft", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result } = await createDraft(dbKey, { ticketId: ticket.id, body: "Try again?", notes: "Saw a 500 at 17:02", author: "ops_token:t1", authorLabel: "agent" });
    expect(result).toMatchObject({ ticket_id: ticket.id, status: "pending", body: "Try again?", notes: "Saw a 500 at 17:02", sent_message_id: null });
  });

  it("returns SupportTicketNotFoundError for an unknown ticket", async () => {
    const { error } = await createDraft(dbKey, { ticketId: "nope", body: "x", notes: null, author: "user:a", authorLabel: null });
    expect(error).toBeInstanceOf(SupportTicketNotFoundError);
  });
});

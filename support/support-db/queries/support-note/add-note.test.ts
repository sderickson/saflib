import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import { addNote } from "./add-note.ts";

describe("addNote", () => {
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

  it("adds a note with its author", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result } = await addNote(dbKey, { ticketId: ticket.id, body: "Looked at logs.", author: "ops_token:t1", authorLabel: "maintenance agent" });
    expect(result).toMatchObject({ ticket_id: ticket.id, body: "Looked at logs.", author: "ops_token:t1", author_label: "maintenance agent" });
  });

  it("returns SupportTicketNotFoundError for an unknown ticket", async () => {
    const { error } = await addNote(dbKey, { ticketId: "nope", body: "x", author: "user:a", authorLabel: null });
    expect(error).toBeInstanceOf(SupportTicketNotFoundError);
  });
});

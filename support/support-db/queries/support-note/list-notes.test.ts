import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { vi } from "vitest";
import { addNote } from "./add-note.ts";
import { listNotes } from "./list-notes.ts";

describe("listNotes", () => {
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

  it("lists a ticket's notes, oldest first", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { ticket: other } = await fileTestTicket(dbKey);
    vi.useFakeTimers({ now: new Date("2026-12-01T00:00:00Z") });
    const first = await addNote(dbKey, { ticketId: ticket.id, body: "first", author: "user:a", authorLabel: null });
    vi.setSystemTime(new Date("2026-12-01T00:01:00Z"));
    const second = await addNote(dbKey, { ticketId: ticket.id, body: "second", author: "user:a", authorLabel: null });
    await addNote(dbKey, { ticketId: other.id, body: "other", author: "user:a", authorLabel: null });
    vi.useRealTimers();
    const { result } = await listNotes(dbKey, ticket.id);
    expect(result?.map((n) => n.id)).toEqual([first.result!.id, second.result!.id]);
  });
});

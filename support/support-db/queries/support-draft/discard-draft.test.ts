import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportDraftNotFoundError } from "#errors.ts";
import { createDraft } from "./create-draft.ts";
import { discardDraft } from "./discard-draft.ts";

describe("discardDraft", () => {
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

  it("marks a pending draft discarded, once", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result: draft } = await createDraft(dbKey, { ticketId: ticket.id, body: "x", notes: null, author: "user:a", authorLabel: null });
    const { result } = await discardDraft(dbKey, ticket.id, draft!.id);
    expect(result?.status).toBe("discarded");
    const again = await discardDraft(dbKey, ticket.id, draft!.id);
    expect(again.error).toBeInstanceOf(SupportDraftNotFoundError);
  });
});

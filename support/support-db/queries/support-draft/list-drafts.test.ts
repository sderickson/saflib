import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { vi } from "vitest";
import { createDraft } from "./create-draft.ts";
import { listDrafts } from "./list-drafts.ts";

describe("listDrafts", () => {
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

  it("lists a ticket's drafts, oldest first", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { ticket: other } = await fileTestTicket(dbKey);
    const params = { body: "b", notes: null, author: "user:a", authorLabel: null };
    vi.useFakeTimers({ now: new Date("2026-12-01T00:00:00Z") });
    const a = await createDraft(dbKey, { ...params, ticketId: ticket.id });
    vi.setSystemTime(new Date("2026-12-01T00:01:00Z"));
    const b = await createDraft(dbKey, { ...params, ticketId: ticket.id });
    await createDraft(dbKey, { ...params, ticketId: other.id });
    vi.useRealTimers();
    const { result } = await listDrafts(dbKey, ticket.id);
    expect(result?.map((d) => d.id)).toEqual([a.result!.id, b.result!.id]);
  });
});

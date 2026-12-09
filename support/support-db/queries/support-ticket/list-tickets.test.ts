import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { vi } from "vitest";
import { listTickets } from "./list-tickets.ts";
import { updateTicket } from "./update-ticket.ts";
import { createDraft } from "../support-draft/create-draft.ts";

describe("listTickets", () => {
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

  it("orders open (oldest first), then waiting, then closed, with pending draft counts", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-01T00:00:00Z") });
    const { ticket: oldOpen } = await fileTestTicket(dbKey, { subject: "old open" });
    vi.setSystemTime(new Date("2026-12-02T00:00:00Z"));
    const { ticket: newOpen } = await fileTestTicket(dbKey, { subject: "new open" });
    const { ticket: waiting } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, waiting.id, { status: "waiting_on_user" });
    const { ticket: closed } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, closed.id, { status: "closed", closed_by: "staff" });
    vi.useRealTimers();
    await createDraft(dbKey, { ticketId: newOpen.id, body: "Try this", notes: null, author: "ops_token:t", authorLabel: "agent" });

    const { result } = await listTickets(dbKey);
    expect(result?.map((t) => t.id)).toEqual([oldOpen.id, newOpen.id, waiting.id, closed.id]);
    expect(result?.find((t) => t.id === newOpen.id)?.pending_drafts).toBe(1);
    expect(result?.find((t) => t.id === oldOpen.id)?.pending_drafts).toBe(0);
  });

  it("filters by status and assignee", async () => {
    const { ticket: mine } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, mine.id, { assignee_user_id: "admin-1" });
    const { ticket: unassigned } = await fileTestTicket(dbKey);
    const { ticket: closed } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, closed.id, { status: "closed", closed_by: "user" });

    expect((await listTickets(dbKey, { assignee: "admin-1" })).result?.map((t) => t.id)).toEqual([mine.id]);
    expect((await listTickets(dbKey, { assignee: "unassigned", statuses: ["open"] })).result?.map((t) => t.id)).toEqual([unassigned.id]);
    expect((await listTickets(dbKey, { statuses: ["closed"] })).result?.map((t) => t.id)).toEqual([closed.id]);
  });
});

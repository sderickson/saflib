import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { getTicket } from "../support-ticket/get-ticket.ts";
import { markTicketRead } from "./mark-ticket-read.ts";

describe("markTicketRead", () => {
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

  it("sets user_read_at without touching updated_at", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const at = new Date(ticket.updated_at.getTime() + 60_000);
    await markTicketRead(dbKey, ticket.id, at);
    const { result } = await getTicket(dbKey, ticket.id);
    expect(result?.user_read_at).toEqual(at);
    expect(result?.updated_at).toEqual(ticket.updated_at);
  });
});

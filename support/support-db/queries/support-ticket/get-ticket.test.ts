import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import { getTicket } from "./get-ticket.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";

describe("getTicket", () => {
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

  it("returns the ticket", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result } = await getTicket(dbKey, ticket.id);
    expect(result).toEqual(ticket);
  });

  it("returns SupportTicketNotFoundError for an unknown id", async () => {
    const { error } = await getTicket(dbKey, "nope");
    expect(error).toBeInstanceOf(SupportTicketNotFoundError);
  });
});

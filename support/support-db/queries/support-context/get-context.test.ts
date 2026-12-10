import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import { getContext } from "./get-context.ts";

describe("getContext", () => {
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

  it("returns the context the ticket was filed with", async () => {
    const { ticket } = await fileTestTicket(dbKey, { context: { defaults: { locale: "fr" }, product: { a: 1 } } });
    const { result } = await getContext(dbKey, ticket.id);
    expect(result).toMatchObject({ ticket_id: ticket.id, defaults: { locale: "fr" }, product: { a: 1 } });
  });

  it("returns SupportTicketNotFoundError for an unknown ticket", async () => {
    const { error } = await getContext(dbKey, "nope");
    expect(error).toBeInstanceOf(SupportTicketNotFoundError);
  });
});

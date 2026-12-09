import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import { updateTicket } from "./update-ticket.ts";

describe("updateTicket", () => {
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

  it("applies the patch and bumps updated_at", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { result } = await updateTicket(dbKey, ticket.id, {
      status: "closed",
      closed_by: "user",
      assignee_user_id: "admin-1",
      email_updates: false,
    });
    expect(result).toMatchObject({ status: "closed", closed_by: "user", assignee_user_id: "admin-1", email_updates: false });
    expect(result!.updated_at.getTime()).toBeGreaterThanOrEqual(ticket.updated_at.getTime());
  });

  it("returns SupportTicketNotFoundError for an unknown id", async () => {
    const { error } = await updateTicket(dbKey, "nope", { status: "open" });
    expect(error).toBeInstanceOf(SupportTicketNotFoundError);
  });
});

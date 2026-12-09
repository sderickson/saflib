import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { addAttachments } from "./add-attachments.ts";
import { listAttachments } from "./list-attachments.ts";

describe("listAttachments", () => {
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

  it("lists only that ticket's attachments, without bytes", async () => {
    const { ticket, message } = await fileTestTicket(dbKey);
    const { ticket: other, message: otherMessage } = await fileTestTicket(dbKey);
    const file = { filename: "a.pdf", contentType: "application/pdf", data: Buffer.from("%PDF") };
    await addAttachments(dbKey, { ticketId: ticket.id, messageId: message.id, files: [file] });
    await addAttachments(dbKey, { ticketId: other.id, messageId: otherMessage.id, files: [file] });
    const { result } = await listAttachments(dbKey, ticket.id);
    expect(result).toHaveLength(1);
    expect(result![0]).toMatchObject({ filename: "a.pdf", message_id: message.id });
    expect(result![0]).not.toHaveProperty("data");
  });
});

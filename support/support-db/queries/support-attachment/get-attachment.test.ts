import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportAttachmentNotFoundError } from "#errors.ts";
import { addAttachments } from "./add-attachments.ts";
import { getAttachment } from "./get-attachment.ts";

describe("getAttachment", () => {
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

  it("returns the bytes, only through the attachment's own ticket", async () => {
    const { ticket, message } = await fileTestTicket(dbKey);
    const { ticket: other } = await fileTestTicket(dbKey);
    const { result: added } = await addAttachments(dbKey, {
      ticketId: ticket.id,
      messageId: message.id,
      files: [{ filename: "a.png", contentType: "image/png", data: Buffer.from("bytes") }],
    });
    const { result } = await getAttachment(dbKey, ticket.id, added![0]!.id);
    expect(result?.data.toString()).toBe("bytes");
    const { error } = await getAttachment(dbKey, other.id, added![0]!.id);
    expect(error).toBeInstanceOf(SupportAttachmentNotFoundError);
  });
});

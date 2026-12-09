import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportAttachmentLimitError, SupportMessageNotFoundError } from "#errors.ts";
import { addAttachments } from "./add-attachments.ts";

const png = (name = "shot.png") => ({ filename: name, contentType: "image/png", data: Buffer.from("png-bytes") });

describe("addAttachments", () => {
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

  it("attaches files to a message and returns them without their bytes", async () => {
    const { ticket, message } = await fileTestTicket(dbKey);
    const { result } = await addAttachments(dbKey, { ticketId: ticket.id, messageId: message.id, files: [png(), png("b.png")] });
    expect(result).toHaveLength(2);
    expect(result![0]).toMatchObject({ filename: "shot.png", content_type: "image/png", size: 9, message_id: message.id });
    expect(result![0]).not.toHaveProperty("data");
  });

  it("caps files per message, all or none", async () => {
    const { ticket, message } = await fileTestTicket(dbKey);
    await addAttachments(dbKey, { ticketId: ticket.id, messageId: message.id, files: [png(), png(), png()] });
    const { error } = await addAttachments(dbKey, { ticketId: ticket.id, messageId: message.id, files: [png(), png(), png()] });
    expect(error).toBeInstanceOf(SupportAttachmentLimitError);
  });

  it("returns SupportMessageNotFoundError for a message on another ticket", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const { message: other } = await fileTestTicket(dbKey);
    const { error } = await addAttachments(dbKey, { ticketId: ticket.id, messageId: other.id, files: [png()] });
    expect(error).toBeInstanceOf(SupportMessageNotFoundError);
  });
});

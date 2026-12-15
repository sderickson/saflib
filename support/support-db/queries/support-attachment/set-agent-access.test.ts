import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { SupportAttachmentNotFoundError } from "#errors.ts";
import { addAttachments } from "./add-attachments.ts";
import { listAttachments } from "./list-attachments.ts";
import { setAttachmentAgentAccess } from "./set-agent-access.ts";

describe("setAttachmentAgentAccess", () => {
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

  async function addOne() {
    const { ticket, message } = await fileTestTicket(dbKey);
    const { result } = await addAttachments(dbKey, {
      ticketId: ticket.id,
      messageId: message.id,
      files: [{ filename: "a.png", contentType: "image/png", data: Buffer.from("bytes") }],
    });
    return { ticket, attachment: result![0]! };
  }

  it("approves and revokes, recording who approved", async () => {
    const { ticket, attachment } = await addOne();
    expect(attachment.agent_access_approved_at).toBeNull();

    const { result: approved } = await setAttachmentAgentAccess(dbKey, {
      ticketId: ticket.id,
      attachmentId: attachment.id,
      approvedBy: "admin-1",
    });
    expect(approved?.agent_access_approved_by).toBe("admin-1");
    expect(approved?.agent_access_approved_at).toBeInstanceOf(Date);
    const { result: listed } = await listAttachments(dbKey, ticket.id);
    expect(listed?.[0]?.agent_access_approved_by).toBe("admin-1");

    const { result: revoked } = await setAttachmentAgentAccess(dbKey, {
      ticketId: ticket.id,
      attachmentId: attachment.id,
      approvedBy: null,
    });
    expect(revoked?.agent_access_approved_at).toBeNull();
    expect(revoked?.agent_access_approved_by).toBeNull();
  });

  it("only through the attachment's own ticket", async () => {
    const { attachment } = await addOne();
    const { ticket: other } = await fileTestTicket(dbKey);
    const { error } = await setAttachmentAgentAccess(dbKey, {
      ticketId: other.id,
      attachmentId: attachment.id,
      approvedBy: "admin-1",
    });
    expect(error).toBeInstanceOf(SupportAttachmentNotFoundError);
  });
});

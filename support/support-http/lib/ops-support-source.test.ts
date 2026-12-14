import { describe, expect, it } from "vitest";
import { supportDb } from "@saflib/support-db";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { addAttachments } from "@saflib/support-db/queries/support-attachment/add-attachments";
import { setAttachmentAgentAccess } from "@saflib/support-db/queries/support-attachment/set-agent-access";
import { opsSupportSource } from "./ops-support-source.ts";
import { supportDigestTile } from "./digest-tile.ts";

const fileTicket = (dbKey: DbKey, subject = "Can't download my form") =>
  throwError(
    createTicket(dbKey, { userId: "u1", subject, body: "It spins forever.", emailUpdates: false, context: { defaults: {}, product: {} } }),
  );

const author = { tokenId: "tok1", tokenName: "support agent" };

describe("opsSupportSource", () => {
  it("lists and reads tickets with user content under untrusted", async () => {
    const dbKey = supportDb.connect();
    const { ticket } = await fileTicket(dbKey, "Can't upload");
    const source = opsSupportSource({ getDbKey: () => dbKey });
    const listed = await source.list({ statuses: ["open"] });
    expect(listed).toMatchObject([{ id: ticket.id, untrusted: { subject: "Can't upload" }, pending_drafts: 0 }]);
    const detail = await source.get(ticket.id);
    expect(detail?.messages[0]?.untrusted.body).toBeTruthy();
    expect(await source.get("nope")).toBeNull();
  });

  it("records drafts and notes against the token, and the tile counts them", async () => {
    const dbKey = supportDb.connect();
    const { ticket } = await fileTicket(dbKey);
    const source = opsSupportSource({ getDbKey: () => dbKey });
    expect(await source.addDraft(ticket.id, { body: "Try again now.", notes: "Deployed a fix." }, author)).toMatchObject({ status: "pending" });
    expect(await source.addNote(ticket.id, "Saw a 500.", author)).toMatchObject({ author: "ops_token:tok1", author_label: "support agent" });
    expect(await source.addNote("nope", "x", author)).toBeNull();
    expect(await source.addDraft("nope", { body: "x", notes: null }, author)).toBeNull();
    const tile = await supportDigestTile({ getDbKey: () => dbKey }).tiles({ since: new Date() });
    expect(tile).toMatchObject({ value: "1 waiting", detail: "1 draft to review", tone: "todo" });
  });

  it("updates work status with assignment, and marks deployed tickets", async () => {
    const dbKey = supportDb.connect();
    const { ticket } = await fileTicket(dbKey);
    const source = opsSupportSource({ getDbKey: () => dbKey });
    expect(await source.update(ticket.id, { assignee_user_id: "admin-1" })).toMatchObject({ work_status: "assigned" });
    expect(await source.update(ticket.id, { work_status: "in_progress", verifier_user_id: "admin-2" })).toMatchObject({
      work_status: "in_progress",
      verifier_user_id: "admin-2",
    });
    expect(await source.update("nope", { work_status: "assigned" })).toBeNull();

    await source.markDeployed([{ id: ticket.id, committed_at: new Date(Date.now() + 60_000).toISOString() }]);
    expect((await source.get(ticket.id))?.ticket.work_status).toBe("deployed");
  });

  it("lists attachments and sends only approved ones", async () => {
    const dbKey = supportDb.connect();
    const { ticket, message } = await fileTicket(dbKey);
    const [shot] = await throwError(
      addAttachments(dbKey, { ticketId: ticket.id, messageId: message.id, files: [{ filename: "shot.png", contentType: "image/png", data: Buffer.from("png") }] }),
    );
    const source = opsSupportSource({ getDbKey: () => dbKey });
    expect((await source.get(ticket.id))?.attachments).toMatchObject([
      { id: shot!.id, agent_access_approved: false, untrusted: { filename: "shot.png" } },
    ]);
    expect(await source.getAttachment(ticket.id, shot!.id)).toEqual({ approved: false });

    await setAttachmentAgentAccess(dbKey, { ticketId: ticket.id, attachmentId: shot!.id, approvedBy: "admin-1" });
    expect(await source.getAttachment(ticket.id, shot!.id)).toMatchObject({ approved: true, contentType: "image/png" });
    expect(await source.getAttachment(ticket.id, "nope")).toBeNull();
  });
});

import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
import { throwError } from "@saflib/utils";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { addAttachments } from "@saflib/support-db/queries/support-attachment/add-attachments";
import { listAttachments } from "@saflib/support-db/queries/support-attachment/list-attachments";
import type { RequestBody } from "@saflib/support-spec/operations/setSupportAttachmentAgentAccessAdmin";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createAdminSupportRouter } from "./index.ts";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9]);

describe("setSupportAttachmentAgentAccessAdmin", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter);
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  const withScreenshot = async () => {
    const { ticket, message } = await throwError(
      createTicket(ctx.dbKey, { userId: "user-1", subject: "Help", body: "See.", emailUpdates: true, context: { defaults: {}, product: {} } }),
    );
    const [attachment] = await throwError(
      addAttachments(ctx.dbKey, { ticketId: ticket.id, messageId: message.id, files: [{ filename: "shot.png", contentType: "image/png", data: PNG }] }),
    );
    return { ticketId: ticket.id, attachmentId: attachment!.id };
  };
  const put = (ticketId: string, attachmentId: string, approved: boolean, headers = makeAdminHeaders("admin-a")) =>
    request(ctx.app)
      .put(`/admin/support/tickets/${ticketId}/attachments/${attachmentId}/agent-access`)
      .set(headers)
      .send({ approved } satisfies RequestBody["setSupportAttachmentAgentAccessAdmin"]);

  it("approves for agents, recording the admin, and revokes", async () => {
    const { ticketId, attachmentId } = await withScreenshot();
    const approved = await put(ticketId, attachmentId, true);
    expect(approved.status).toBe(200);
    expect(approved.body.attachment).toMatchObject({ id: attachmentId, agent_access_approved_at: expect.any(String) });
    const [row] = await throwError(listAttachments(ctx.dbKey, ticketId));
    expect(row?.agent_access_approved_by).toBe("admin-a");

    const revoked = await put(ticketId, attachmentId, false);
    expect(revoked.body.attachment.agent_access_approved_at).toBeNull();
  });

  it("404s for an attachment on another ticket", async () => {
    const { attachmentId } = await withScreenshot();
    const { ticketId: other } = await withScreenshot();
    expect((await put(other, attachmentId, true)).status).toBe(404);
  });

  it("is site admins only", async () => {
    const { ticketId, attachmentId } = await withScreenshot();
    expect((await put(ticketId, attachmentId, true, makeUserHeaders("user-1"))).status).toBe(403);
  });
});

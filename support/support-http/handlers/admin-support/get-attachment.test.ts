import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
import { throwError } from "@saflib/utils";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { addAttachments } from "@saflib/support-db/queries/support-attachment/add-attachments";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createAdminSupportRouter } from "./index.ts";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9]);

describe("getSupportAttachmentAdmin", () => {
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

  it("shows a site admin the screenshot inline", async () => {
    const { ticketId, attachmentId } = await withScreenshot();
    const response = await request(ctx.app).get(`/admin/support/tickets/${ticketId}/attachments/${attachmentId}`).set(makeAdminHeaders("admin-a")).buffer(true);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("image/png");
    expect(response.headers["content-disposition"]).toMatch(/^inline;/);
  });

  it("is site admins only", async () => {
    const { ticketId, attachmentId } = await withScreenshot();
    const response = await request(ctx.app).get(`/admin/support/tickets/${ticketId}/attachments/${attachmentId}`).set(makeUserHeaders("user-1"));
    expect(response.status).toBe(403);
  });
});

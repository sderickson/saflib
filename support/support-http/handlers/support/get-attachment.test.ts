import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createSupportTicketsRouter } from "./index.ts";

const PDF = Buffer.from("%PDF-1.7 test");

describe("getSupportAttachment", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 100 });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  const fileWithPdf = async (headers: Record<string, string>) => {
    const filed = await request(ctx.app)
      .post("/support/tickets")
      .set(headers)
      .send({ subject: "Help", body: "Attached.", email_updates: true, context: { defaults: {}, product: {} } });
    const ticketId = filed.body.ticket.id as string;
    const attached = await request(ctx.app)
      .post(`/support/tickets/${ticketId}/messages/${filed.body.message.id}/attachments`)
      .set(headers)
      .attach("files", PDF, { filename: "notice.pdf", contentType: "application/pdf" });
    return { ticketId, attachmentId: attached.body.attachments[0].id as string };
  };

  it("sends the owner the file as a download", async () => {
    const headers = makeUserHeaders("dl-me");
    const { ticketId, attachmentId } = await fileWithPdf(headers);
    const response = await request(ctx.app).get(`/support/tickets/${ticketId}/attachments/${attachmentId}`).set(headers).buffer(true);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("application/pdf");
    expect(response.headers["content-disposition"]).toMatch(/^attachment; filename="notice.pdf"/);
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["cross-origin-resource-policy"]).toBe("same-site");
    expect(Buffer.from(response.body).toString()).toBe(PDF.toString());
  });

  it("returns 404 to anyone else", async () => {
    const { ticketId, attachmentId } = await fileWithPdf(makeUserHeaders("dl-owner"));
    const response = await request(ctx.app).get(`/support/tickets/${ticketId}/attachments/${attachmentId}`).set(makeUserHeaders("dl-stranger"));
    expect(response.status).toBe(404);
  });
});

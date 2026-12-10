import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createSupportTicketsRouter } from "./index.ts";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

const file = async (app: SlimRouteTestContext["app"], headers: Record<string, string>) => {
  const response = await request(app)
    .post("/support/tickets")
    .set(headers)
    .send({ subject: "Help", body: "See screenshot.", email_updates: true, context: { defaults: {}, product: {} } });
  expect(response.status).toBe(201);
  return { ticketId: response.body.ticket.id as string, messageId: response.body.message.id as string };
};

describe("attachSupportFiles", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 100 });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("attaches a screenshot the thread then shows", async () => {
    const headers = makeUserHeaders("attach-me");
    const { ticketId, messageId } = await file(ctx.app, headers);
    const response = await request(ctx.app)
      .post(`/support/tickets/${ticketId}/messages/${messageId}/attachments`)
      .set(headers)
      .attach("files", PNG, { filename: "shot.png", contentType: "image/png" });
    expect(response.status).toBe(201);
    expect(response.body.attachments[0]).toMatchObject({ filename: "shot.png", content_type: "image/png", size: PNG.length });
    const thread = await request(ctx.app).get(`/support/tickets/${ticketId}`).set(headers);
    expect(thread.body.messages[0].attachments).toHaveLength(1);
  });

  it("rejects a file that isn't an image or PDF, whatever it claims", async () => {
    const headers = makeUserHeaders("attach-html");
    const { ticketId, messageId } = await file(ctx.app, headers);
    const response = await request(ctx.app)
      .post(`/support/tickets/${ticketId}/messages/${messageId}/attachments`)
      .set(headers)
      .attach("files", Buffer.from("<html><script>alert(1)</script>"), { filename: "shot.png", contentType: "image/png" });
    expect(response.status).toBe(422);
  });

  it("returns 404 on someone else's ticket", async () => {
    const { ticketId, messageId } = await file(ctx.app, makeUserHeaders("attach-owner"));
    const response = await request(ctx.app)
      .post(`/support/tickets/${ticketId}/messages/${messageId}/attachments`)
      .set(makeUserHeaders("attach-stranger"))
      .attach("files", PNG, { filename: "shot.png", contentType: "image/png" });
    expect(response.status).toBe(404);
  });

  it("returns 413 for a file over 10 MB", async () => {
    const headers = makeUserHeaders("attach-big");
    const { ticketId, messageId } = await file(ctx.app, headers);
    const big = Buffer.concat([PNG, Buffer.alloc(10 * 1024 * 1024)]);
    const response = await request(ctx.app)
      .post(`/support/tickets/${ticketId}/messages/${messageId}/attachments`)
      .set(headers)
      .attach("files", big, { filename: "big.png", contentType: "image/png" });
    expect(response.status).toBe(413);
  });
});

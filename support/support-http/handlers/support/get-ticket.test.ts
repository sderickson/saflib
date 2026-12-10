import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { addMessage } from "@saflib/support-db/queries/support-message/add-message";
import { createSupportTicketsRouter } from "./index.ts";

const file = async (app: SlimRouteTestContext["app"], headers: Record<string, string>, subject = "Help") => {
  const response = await request(app)
    .post("/support/tickets")
    .set(headers)
    .send({ subject, body: "Something broke.", email_updates: true, context: { defaults: { locale: "en" }, product: {} } });
  expect(response.status).toBe(201);
  return response.body.ticket as { id: string };
};

describe("getSupportTicket", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 100 });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("returns the ticket with its thread and context", async () => {
    const headers = makeUserHeaders("get-me");
    const ticket = await file(ctx.app, headers);
    const response = await request(ctx.app).get(`/support/tickets/${ticket.id}`).set(headers);
    expect(response.status).toBe(200);
    expect(response.body.ticket.id).toBe(ticket.id);
    expect(response.body.messages).toHaveLength(1);
    expect(response.body.context).toEqual({ defaults: { locale: "en" }, product: {} });
  });

  it("marks a staff reply read when the user opens the ticket", async () => {
    const headers = makeUserHeaders("get-unread");
    const ticket = await file(ctx.app, headers);
    await addMessage(ctx.dbKey, { ticketId: ticket.id, authorKind: "staff", authorUserId: "admin-1", body: "Try again?", status: "waiting_on_user" });
    const before = await request(ctx.app).get("/support/tickets").set(headers);
    expect(before.body.tickets[0].unread).toBe(true);
    const opened = await request(ctx.app).get(`/support/tickets/${ticket.id}`).set(headers);
    expect(opened.body.ticket.unread).toBe(false);
    expect(opened.body.messages[1].attachments).toEqual([]);
    const after = await request(ctx.app).get("/support/tickets").set(headers);
    expect(after.body.tickets[0].unread).toBe(false);
  });

  it("returns 404 for someone else's ticket", async () => {
    const ticket = await file(ctx.app, makeUserHeaders("get-owner"));
    const response = await request(ctx.app).get(`/support/tickets/${ticket.id}`).set(makeUserHeaders("get-stranger"));
    expect(response.status).toBe(404);
  });

  it("returns 404 for an unknown id", async () => {
    const response = await request(ctx.app).get("/support/tickets/nope").set(makeUserHeaders("get-me"));
    expect(response.status).toBe(404);
  });
});

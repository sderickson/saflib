import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createSupportTicketsRouter } from "./index.ts";

const file = async (app: SlimRouteTestContext["app"], headers: Record<string, string>, subject = "Help") => {
  const response = await request(app)
    .post("/support/tickets")
    .set(headers)
    .send({ subject, body: "Something broke.", email_updates: true, context: { defaults: { locale: "en" }, product: {} } });
  expect(response.status).toBe(201);
  return response.body.ticket as { id: string };
};

describe("replySupportTicket", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 100 });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("adds the reply and reopens a closed ticket", async () => {
    const headers = makeUserHeaders("reply-me");
    const ticket = await file(ctx.app, headers);
    await request(ctx.app).patch(`/support/tickets/${ticket.id}`).set(headers).send({ status: "closed" });
    const response = await request(ctx.app).post(`/support/tickets/${ticket.id}/messages`).set(headers).send({ body: "Still broken." });
    expect(response.status).toBe(201);
    expect(response.body.message).toMatchObject({ author_kind: "user", body: "Still broken." });
    expect(response.body.ticket).toMatchObject({ status: "open", closed_by: null });
  });

  it("returns 404 for someone else's ticket", async () => {
    const ticket = await file(ctx.app, makeUserHeaders("reply-owner"));
    const response = await request(ctx.app)
      .post(`/support/tickets/${ticket.id}/messages`)
      .set(makeUserHeaders("reply-stranger"))
      .send({ body: "hi" });
    expect(response.status).toBe(404);
  });
});

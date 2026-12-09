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

describe("updateSupportTicket", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 100 });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("closes as the user, then reopens", async () => {
    const headers = makeUserHeaders("update-me");
    const ticket = await file(ctx.app, headers);
    const closed = await request(ctx.app).patch(`/support/tickets/${ticket.id}`).set(headers).send({ status: "closed" });
    expect(closed.status).toBe(200);
    expect(closed.body.ticket).toMatchObject({ status: "closed", closed_by: "user" });
    const reopened = await request(ctx.app).patch(`/support/tickets/${ticket.id}`).set(headers).send({ status: "open" });
    expect(reopened.body.ticket).toMatchObject({ status: "open", closed_by: null });
  });

  it("toggles email updates without touching the status", async () => {
    const headers = makeUserHeaders("update-me");
    const ticket = await file(ctx.app, headers);
    const response = await request(ctx.app).patch(`/support/tickets/${ticket.id}`).set(headers).send({ email_updates: false });
    expect(response.body.ticket).toMatchObject({ status: "open", email_updates: false });
  });

  it("returns 404 for someone else's ticket", async () => {
    const ticket = await file(ctx.app, makeUserHeaders("update-owner"));
    const response = await request(ctx.app)
      .patch(`/support/tickets/${ticket.id}`)
      .set(makeUserHeaders("update-stranger"))
      .send({ status: "closed" });
    expect(response.status).toBe(404);
  });
});

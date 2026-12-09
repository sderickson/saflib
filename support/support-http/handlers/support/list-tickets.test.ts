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

describe("listSupportTickets", () => {
  let ctx: SlimRouteTestContext;
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 100 });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("lists only the signed-in user's tickets", async () => {
    const mine = makeUserHeaders("list-me");
    const ticket = await file(ctx.app, mine, "Mine");
    await file(ctx.app, makeUserHeaders("list-other"), "Theirs");
    const response = await request(ctx.app).get("/support/tickets").set(mine);
    expect(response.status).toBe(200);
    expect(response.body.tickets.map((t: { id: string }) => t.id)).toEqual([ticket.id]);
  });
});

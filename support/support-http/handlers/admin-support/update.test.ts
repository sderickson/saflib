import { beforeAll, afterAll, describe, it, expect, vi } from "vitest";
import request from "supertest";
import { makeAdminHeaders } from "@saflib/express";
import { throwError } from "@saflib/utils";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createAdminSupportRouter } from "./index.ts";

const file = (ctx: SlimRouteTestContext, userId = "user-1") =>
  throwError(
    createTicket(ctx.dbKey, {
      userId,
      subject: "Help",
      body: "Broken.",
      emailUpdates: true,
      context: { defaults: { locale: "en" }, product: { record_id: "r1" } },
    }),
  ).then((r) => r.ticket);

describe("updateSupportTicketAdmin", () => {
  let ctx: SlimRouteTestContext;
  const notifier = { staffReplied: vi.fn(async () => {}), userWrote: vi.fn(), reminder: vi.fn(), autoClosed: vi.fn() };
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter, { notifier });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("assigns, unassigns and closes as staff", async () => {
    const ticket = await file(ctx);
    const admin = makeAdminHeaders("admin-a");
    const assigned = await request(ctx.app).patch(`/admin/support/tickets/${ticket.id}`).set(admin).send({ assignee_user_id: "admin-b" });
    expect(assigned.status).toBe(200);
    expect(assigned.body.ticket.assignee_user_id).toBe("admin-b");
    const closed = await request(ctx.app).patch(`/admin/support/tickets/${ticket.id}`).set(admin).send({ status: "closed", assignee_user_id: null });
    expect(closed.body.ticket).toMatchObject({ status: "closed", closed_by: "staff", assignee_user_id: null });
  });

  it("returns 404 for an unknown ticket", async () => {
    const response = await request(ctx.app).patch("/admin/support/tickets/nope").set(makeAdminHeaders()).send({ status: "open" });
    expect(response.status).toBe(404);
  });
});

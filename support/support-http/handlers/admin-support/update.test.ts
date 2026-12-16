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

  it("moves work status with assignment, and hands the ticket to whoever is next", async () => {
    const ticket = await file(ctx);
    const admin = makeAdminHeaders("admin-a");
    const patch = (body: object) => request(ctx.app).patch(`/admin/support/tickets/${ticket.id}`).set(admin).send(body);

    expect((await patch({ assignee_user_id: "admin-a" })).body.ticket.work_status).toBe("assigned");
    expect((await patch({ work_status: "in_progress" })).body.ticket.work_status).toBe("in_progress");
    // Once it's deployed, the person who checks the fix becomes the assignee.
    const checking = await patch({ work_status: "deployed", assignee_user_id: "admin-b" });
    expect(checking.body.ticket).toMatchObject({ work_status: "deployed", assignee_user_id: "admin-b" });
    expect(checking.body.ticket).not.toHaveProperty("verifier_user_id");
    expect((await patch({ verifier_user_id: "admin-b" })).status).toBe(400);
    await patch({ work_status: "in_progress" });
    // Unassigning in-progress work leaves its status alone.
    expect((await patch({ assignee_user_id: null })).body.ticket.work_status).toBe("in_progress");
    await patch({ work_status: "assigned", assignee_user_id: "admin-a" });
    expect((await patch({ assignee_user_id: null })).body.ticket.work_status).toBe("unassigned");
  });

  it("returns 404 for an unknown ticket", async () => {
    const response = await request(ctx.app).patch("/admin/support/tickets/nope").set(makeAdminHeaders()).send({ status: "open" });
    expect(response.status).toBe(404);
  });
});

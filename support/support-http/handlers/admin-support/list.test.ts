import { beforeAll, afterAll, describe, it, expect, vi } from "vitest";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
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
import { updateTicket } from "@saflib/support-db/queries/support-ticket/update-ticket";

describe("listSupportTicketsAdmin", () => {
  let ctx: SlimRouteTestContext;
  const notifier = { staffReplied: vi.fn(async () => {}), userWrote: vi.fn(), reminder: vi.fn(), autoClosed: vi.fn() };
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter, { notifier });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("lists tickets with staff fields, filtered by status and assignee", async () => {
    const assigned = await file(ctx);
    await updateTicket(ctx.dbKey, assigned.id, { assignee_user_id: "admin-a" });
    const closed = await file(ctx);
    await updateTicket(ctx.dbKey, closed.id, { status: "closed", closed_by: "user" });
    const admin = makeAdminHeaders("admin-a");

    const all = await request(ctx.app).get("/admin/support/tickets").set(admin);
    expect(all.status).toBe(200);
    expect(all.body.tickets.find((t: { id: string }) => t.id === assigned.id)).toMatchObject({ user_id: "user-1", assignee_user_id: "admin-a", pending_drafts: 0 });

    const mine = await request(ctx.app).get("/admin/support/tickets?assignee=admin-a").set(admin);
    expect(mine.body.tickets.map((t: { id: string }) => t.id)).toEqual([assigned.id]);
    const closedOnly = await request(ctx.app).get("/admin/support/tickets?status=closed").set(admin);
    expect(closedOnly.body.tickets.map((t: { id: string }) => t.id)).toContain(closed.id);
    expect(closedOnly.body.tickets.every((t: { status: string }) => t.status === "closed")).toBe(true);
  });

  it("is for site admins only", async () => {
    const response = await request(ctx.app).get("/admin/support/tickets").set(makeUserHeaders());
    expect(response.status).toBe(403);
  });
});

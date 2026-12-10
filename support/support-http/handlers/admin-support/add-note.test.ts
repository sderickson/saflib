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

describe("addSupportNoteAdmin", () => {
  let ctx: SlimRouteTestContext;
  const notifier = { staffReplied: vi.fn(async () => {}), userWrote: vi.fn(), reminder: vi.fn(), autoClosed: vi.fn() };
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter, { notifier });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("adds a note authored by the admin", async () => {
    const ticket = await file(ctx);
    const response = await request(ctx.app).post(`/admin/support/tickets/${ticket.id}/notes`).set(makeAdminHeaders("admin-a")).send({ body: "Asked eng." });
    expect(response.status).toBe(201);
    expect(response.body.note).toMatchObject({ body: "Asked eng.", author: { kind: "admin", user_id: "admin-a", token_id: null, label: null } });
  });

  it("returns 404 for an unknown ticket", async () => {
    const response = await request(ctx.app).post("/admin/support/tickets/nope/notes").set(makeAdminHeaders()).send({ body: "x" });
    expect(response.status).toBe(404);
  });
});

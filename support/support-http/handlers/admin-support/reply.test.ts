import { beforeAll, afterAll, describe, it, expect, vi } from "vitest";
import request from "supertest";
import { makeAdminHeaders } from "@saflib/express";
import { throwError } from "@saflib/utils";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { createDraft } from "@saflib/support-db/queries/support-draft/create-draft";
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

describe("replySupportTicketAdmin", () => {
  let ctx: SlimRouteTestContext;
  const notifier = { staffReplied: vi.fn(async () => {}), userWrote: vi.fn(), reminder: vi.fn(), autoClosed: vi.fn() };
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter, { notifier });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("sends a staff reply, moves the ticket, and tells the user", async () => {
    const ticket = await file(ctx);
    const response = await request(ctx.app)
      .post(`/admin/support/tickets/${ticket.id}/messages`)
      .set(makeAdminHeaders("admin-a"))
      .send({ body: "Try again?", status: "waiting_on_user" });
    expect(response.status).toBe(201);
    expect(response.body.message).toMatchObject({ author_kind: "staff", author_user_id: "admin-a", body: "Try again?" });
    expect(response.body.ticket.status).toBe("waiting_on_user");
    expect(notifier.staffReplied).toHaveBeenCalledWith(expect.objectContaining({ id: ticket.id }));
  });

  it("sends a draft as edited and marks it sent", async () => {
    const ticket = await file(ctx);
    const draft = await throwError(createDraft(ctx.dbKey, { ticketId: ticket.id, body: "Draft", notes: null, author: "ops_token:t", authorLabel: "agent" }));
    const response = await request(ctx.app)
      .post(`/admin/support/tickets/${ticket.id}/messages`)
      .set(makeAdminHeaders("admin-a"))
      .send({ body: "Edited draft", status: "closed", draft_id: draft.id });
    expect(response.status).toBe(201);
    expect(response.body.message.body).toBe("Edited draft");
    expect(response.body.ticket).toMatchObject({ status: "closed", closed_by: "staff", pending_drafts: 0 });

    const again = await request(ctx.app)
      .post(`/admin/support/tickets/${ticket.id}/messages`)
      .set(makeAdminHeaders("admin-a"))
      .send({ body: "x", status: "open", draft_id: draft.id });
    expect(again.status).toBe(404);
  });

  it("returns 404 for an unknown ticket", async () => {
    const response = await request(ctx.app).post("/admin/support/tickets/nope/messages").set(makeAdminHeaders()).send({ body: "x", status: "open" });
    expect(response.status).toBe(404);
  });
});

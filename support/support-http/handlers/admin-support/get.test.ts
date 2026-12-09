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
import { addNote } from "@saflib/support-db/queries/support-note/add-note";

describe("getSupportTicketAdmin", () => {
  let ctx: SlimRouteTestContext;
  const notifier = { staffReplied: vi.fn(async () => {}), userWrote: vi.fn(), reminder: vi.fn(), autoClosed: vi.fn() };
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter, { notifier });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("returns the ticket with thread, notes, drafts and context", async () => {
    const ticket = await file(ctx);
    await addNote(ctx.dbKey, { ticketId: ticket.id, body: "Checked logs.", author: "ops_token:tok1", authorLabel: "maintenance agent" });
    await createDraft(ctx.dbKey, { ticketId: ticket.id, body: "Try again?", notes: "Fixed at 17:30", author: "ops_token:tok1", authorLabel: "maintenance agent" });
    const response = await request(ctx.app).get(`/admin/support/tickets/${ticket.id}`).set(makeAdminHeaders());
    expect(response.status).toBe(200);
    expect(response.body.ticket).toMatchObject({ id: ticket.id, pending_drafts: 1 });
    expect(response.body.messages[0]).toMatchObject({ author_kind: "user", author_user_id: "user-1" });
    expect(response.body.notes[0]).toMatchObject({ body: "Checked logs.", author: { kind: "agent", token_id: "tok1", label: "maintenance agent", user_id: null } });
    expect(response.body.drafts[0]).toMatchObject({ status: "pending", notes: "Fixed at 17:30" });
    expect(response.body.context).toEqual({ defaults: { locale: "en" }, product: { record_id: "r1" } });
  });

  it("returns 404 for an unknown ticket", async () => {
    const response = await request(ctx.app).get("/admin/support/tickets/nope").set(makeAdminHeaders());
    expect(response.status).toBe(404);
  });
});

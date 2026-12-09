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

describe("discardSupportDraftAdmin", () => {
  let ctx: SlimRouteTestContext;
  const notifier = { staffReplied: vi.fn(async () => {}), userWrote: vi.fn(), reminder: vi.fn(), autoClosed: vi.fn() };
  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAdminSupportRouter, { notifier });
  });
  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("discards a pending draft, once", async () => {
    const ticket = await file(ctx);
    const draft = await throwError(createDraft(ctx.dbKey, { ticketId: ticket.id, body: "x", notes: null, author: "user:a", authorLabel: null }));
    const url = `/admin/support/tickets/${ticket.id}/drafts/${draft.id}/discard`;
    const response = await request(ctx.app).post(url).set(makeAdminHeaders());
    expect(response.status).toBe(200);
    expect(response.body.draft.status).toBe("discarded");
    expect((await request(ctx.app).post(url).set(makeAdminHeaders())).status).toBe(404);
  });
});

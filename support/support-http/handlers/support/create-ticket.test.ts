import { beforeAll, afterAll, describe, it, expect, vi } from "vitest";
import request from "supertest";
import { makeUserHeaders } from "@saflib/express";
import type { RequestBody } from "@saflib/support-spec/operations/createSupportTicket";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createSupportTicketsRouter } from "./index.ts";

const ticket = (overrides: Partial<RequestBody["createSupportTicket"]> = {}): RequestBody["createSupportTicket"] => ({
  subject: "Can't download my form",
  body: "The download button does nothing.",
  email_updates: true,
  context: { defaults: { route: { fullPath: "/forms/abc" } }, product: { record_id: "abc" } },
  ...overrides,
});

describe("createSupportTicket", () => {
  let ctx: SlimRouteTestContext;
  const notifier = {
    staffReplied: vi.fn(),
    userWrote: vi.fn(async () => {}),
    reminder: vi.fn(),
    autoClosed: vi.fn(),
  };

  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createSupportTicketsRouter, { writesPerHour: 2, notifier, ticketIdPrefix: "DESK" });
  });

  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("files an open ticket with its first message", async () => {
    const response = await request(ctx.app).post("/support/tickets").set(makeUserHeaders("filer-1")).send(ticket());
    expect(response.status).toBe(201);
    expect(response.body.ticket).toMatchObject({
      id: "DESK-1",
      subject: "Can't download my form",
      status: "open",
      email_updates: true,
    });
    expect(response.body.ticket).not.toHaveProperty("user_id");
    expect(response.body.message).toMatchObject({ author_kind: "user", body: "The download button does nothing." });
    expect(notifier.userWrote).toHaveBeenCalledWith(expect.objectContaining({ id: response.body.ticket.id }), "created");
  });

  it("won't start with a prefix that isn't letters and digits", () => {
    expect(() => acquireRouterSlimRouteTest(createSupportTicketsRouter, { ticketIdPrefix: "DE-SK" })).toThrow(
      /letter, then letters and digits/,
    );
  });

  it("still files the ticket when the notification fails", async () => {
    notifier.userWrote.mockRejectedValueOnce(new Error("email down"));
    const response = await request(ctx.app).post("/support/tickets").set(makeUserHeaders("filer-4")).send(ticket());
    expect(response.status).toBe(201);
  });

  it("returns 413 when the context is over 16 KB", async () => {
    const response = await request(ctx.app)
      .post("/support/tickets")
      .set(makeUserHeaders("filer-2"))
      .send(ticket({ context: { defaults: {}, product: { blob: "x".repeat(17 * 1024) } } }));
    expect(response.status).toBe(413);
  });

  it("returns 429 once the user is over the hourly limit", async () => {
    const headers = makeUserHeaders("filer-3");
    expect((await request(ctx.app).post("/support/tickets").set(headers).send(ticket())).status).toBe(201);
    expect((await request(ctx.app).post("/support/tickets").set(headers).send(ticket())).status).toBe(201);
    expect((await request(ctx.app).post("/support/tickets").set(headers).send(ticket())).status).toBe(429);
  });

  it("returns 401 when not signed in", async () => {
    const response = await request(ctx.app).post("/support/tickets").send(ticket());
    expect(response.status).toBe(401);
  });
});

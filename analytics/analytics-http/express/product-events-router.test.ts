import { describe, it, expect, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import { createErrorMiddleware } from "@saflib/express";
import { InMemoryAnalyticsService, capturedAnalyticsCalls, clearCapturedAnalyticsCalls } from "@saflib/analytics-service";
import { createProductEventsRouter, type ProductEventsRouterOptions } from "./product-events-router.ts";

const signedIn = {
  "x-requested-with": "XMLHttpRequest",
  "x-user-id": "u1",
  "x-user-email": "u1@example.com",
  "x-user-email-verified": "true",
} as const;

function setup(options: ProductEventsRouterOptions = {}) {
  const analytics = new InMemoryAnalyticsService();
  const app = express();
  app.use(express.json());
  app.use(createProductEventsRouter({ allowedEvents: ["signup.started", "matter.viewed"], getAnalytics: () => analytics, ...options }));
  app.use(createErrorMiddleware());
  return { app };
}

const post = (app: express.Express, body: object, headers: Record<string, string> = { "x-requested-with": "XMLHttpRequest" }) =>
  request(app).post("/product-events").set(headers).send(body);

/** What the in-memory analytics service captured: event names, and whether it was a signed-in user. */
const captured = () =>
  capturedAnalyticsCalls
    .filter((c) => c.kind === "capture")
    .map((c) => ({ event: c.event, user: c.distinctId === "u1" ? "u1" : "anonymous", context: c.context }));

beforeEach(() => clearCapturedAnalyticsCalls());

describe("POST /product-events", () => {
  it("records signed-in events as the user and others anonymously", async () => {
    const { app } = setup();
    await post(app, { product_event: { event: "matter.viewed", context: { tab: "files" } } }, signedIn).expect(204);
    await post(app, { product_event: { event: "signup.started" } }).expect(204);
    expect(captured()).toMatchObject([
      { event: "matter.viewed", user: "u1", context: { tab: "files" } },
      { event: "signup.started", user: "anonymous" },
    ]);
  });

  it("rejects unknown names, malformed bodies and oversized properties", async () => {
    const { app } = setup();
    await post(app, { product_event: { event: "made.up" } }).expect(400);
    await post(app, { product_event: { event: "<script>" } }).expect(400);
    await post(app, { product_event: { event: "signup.started", extra: 1 } }).expect(400);
    await post(app, { product_event: { event: "signup.started", context: { blob: "x".repeat(3000) } } }).expect(400);
    expect(captured()).toEqual([]);
  });

  it("rate limits per IP and for all anonymous traffic, separately from signed-in users", async () => {
    const { app } = setup({ limits: { perIp: 2, anonymous: 100, perUser: 1 } });
    const ev = { product_event: { event: "signup.started" } };
    await post(app, ev).expect(204);
    await post(app, ev).expect(204);
    await post(app, ev).expect(429);
    await post(app, ev, signedIn).expect(204);
    await post(app, ev, signedIn).expect(429);
    expect(captured().filter((c) => c.user === "anonymous")).toHaveLength(2);
    expect(captured().filter((c) => c.user === "u1")).toHaveLength(1);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as node from "@saflib/node";
import client from "@prometheus-io/client";
import {
  clearCapturedAnalyticsCalls,
  capturedAnalyticsCalls,
  createAnalyticsService,
  makeTypedAnalytics,
  setAnalyticsConsentResolver,
} from "./index.ts";

describe("createAnalyticsService", () => {
  beforeEach(() => {
    clearCapturedAnalyticsCalls();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    const g = node.getSafContext;
    if (vi.isMockFunction(g)) {
      vi.mocked(g).mockRestore();
    }
  });

  it("uses in-memory when type is in-memory", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.spyOn(node, "getSafContext").mockReturnValue({
      serviceName: "example-http",
      subsystemName: "http",
      operationName: "op",
      auth: { userId: "u" },
    });
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "e" });
    expect(capturedAnalyticsCalls).toHaveLength(1);
  });

  it("counts each event by name in Prometheus and logs it as a product event", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.spyOn(node, "getSafContext").mockReturnValue({
      serviceName: "example-http",
      subsystemName: "http",
      operationName: "op",
      auth: { userId: "u" },
    });
    const info = vi.fn();
    vi.spyOn(node, "getSafReporters").mockReturnValue({ log: { info } } as unknown as ReturnType<typeof node.getSafReporters>);
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "counted.event" });
    svc.capture({ event: "counted.event" });
    const metric = await client.register.getSingleMetricAsString("saf_product_events_total");
    expect(metric).toContain('saf_product_events_total{event="counted.event"} 2');
    expect(info).toHaveBeenCalledWith("Product event: counted.event", expect.objectContaining({ product_event: "counted.event" }));
    vi.mocked(node.getSafReporters).mockRestore();
  });

  it("throws when SafContext has no auth.userId", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.spyOn(node, "getSafContext").mockReturnValue({
      serviceName: "example-http",
      subsystemName: "http",
      operationName: "op",
    });
    const svc = createAnalyticsService({ type: "in-memory" });
    expect(() => svc.capture({ event: "e" })).toThrow(/auth\.userId/);
  });
});

describe("makeTypedAnalytics", () => {
  beforeEach(() => {
    clearCapturedAnalyticsCalls();
    vi.stubEnv("NODE_ENV", "test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("forwards capture with typed events", () => {
    type MyEvent = { event: "custom"; context?: { x: number } };
    const base = createAnalyticsService({ type: "in-memory" });
    const typed = makeTypedAnalytics<MyEvent>(base);
    typed.capture({ event: "custom", context: { x: 3 } });
    expect(capturedAnalyticsCalls[0]).toMatchObject({
      kind: "capture",
      distinctId: "test-user-id",
      event: "custom",
      context: { x: 3 },
    });
  });
});

describe("capture merges ProductEvent envelope org", () => {
  it("includes org in capture properties", () => {
    clearCapturedAnalyticsCalls();
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({
      event: "org_create",
      org: "Og4k_wZ7",
      context: { orgId: "Og4k_wZ7" },
    });
    expect(capturedAnalyticsCalls[0]).toMatchObject({
      kind: "capture",
      event: "org_create",
      context: expect.objectContaining({
        org: "Og4k_wZ7",
        orgId: "Og4k_wZ7",
      }),
    });
  });
});

describe("capture merges SafContext (e.g. host)", () => {
  const safWithHost: node.SafContext = {
    requestId: "r1",
    serviceName: "example-http",
    subsystemName: "http",
    operationName: "PostMatter",
    host: "api.example.com",
    origin: "https://app.example",
    userAgent: "vitest/1",
    clientIp: "203.0.113.1",
    acceptLanguage: "en-US,en;q=0.9",
    auth: { userId: "merge-user" },
  };

  beforeEach(() => {
    clearCapturedAnalyticsCalls();
    vi.stubEnv("NODE_ENV", "development");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    const g = node.getSafContext;
    if (vi.isMockFunction(g)) {
      vi.mocked(g).mockRestore();
    }
  });

  it("event context overrides duplicate keys from SafContext merge", () => {
    vi.spyOn(node, "getSafContext").mockReturnValue(safWithHost);
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "evt", context: { host: "client" } });
    expect(capturedAnalyticsCalls[0]).toMatchObject({
      kind: "capture",
      distinctId: "merge-user",
      context: {
        host: "client",
        origin: "https://app.example",
        user_agent: "vitest/1",
        accept_language: "en-US,en;q=0.9",
      },
    });
  });

  it("keeps device and network identifiers out of the event's log line", () => {
    vi.spyOn(node, "getSafContext").mockReturnValue(safWithHost);
    const info = vi.fn();
    vi.spyOn(node, "getSafReporters").mockReturnValue({
      log: { info } as unknown as node.SafReporters["log"],
      logError: vi.fn(),
    });
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "evt" });

    // The analytics provider still gets them.
    expect(capturedAnalyticsCalls[0]).toMatchObject({
      context: { user_agent: "vitest/1" },
    });
    expect(info).toHaveBeenCalled();
    for (const [, meta] of info.mock.calls as [
      string,
      { context: Record<string, unknown> },
    ][]) {
      expect(meta.context).toMatchObject({
        host: "api.example.com",
        origin: "https://app.example",
      });
      for (const key of ["user_agent", "client_ip", "accept_language"]) {
        expect(meta.context).not.toHaveProperty(key);
      }
    }
    expect(JSON.stringify(info.mock.calls)).not.toContain("203.0.113.1");
    vi.mocked(node.getSafReporters).mockRestore();
  });
});

describe("analytics consent", () => {
  beforeEach(() => {
    clearCapturedAnalyticsCalls();
    vi.stubEnv("NODE_ENV", "development");
    vi.spyOn(node, "getSafContext").mockReturnValue({
      serviceName: "example-http",
      subsystemName: "http",
      operationName: "op",
      auth: { userId: "user-1" },
    });
  });

  afterEach(() => {
    setAnalyticsConsentResolver(undefined);
    vi.unstubAllEnvs();
    vi.mocked(node.getSafContext).mockRestore();
  });

  it("identifies the user when they consented (or no resolver is set)", () => {
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "e1" });
    setAnalyticsConsentResolver(() => true);
    svc.capture({ event: "e2" });
    expect(capturedAnalyticsCalls.map((c) => c.distinctId)).toEqual(["user-1", "user-1"]);
    expect(capturedAnalyticsCalls[1]!.kind === "capture" && capturedAnalyticsCalls[1]!.context).toBeFalsy();
  });

  it("captures anonymously, unlinked and without a person profile, when they didn't", () => {
    setAnalyticsConsentResolver((userId) => userId !== "user-1");
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "e1", org: "org-1" });
    svc.capture({ event: "e2" });

    const [first, second] = capturedAnalyticsCalls;
    expect(first!.distinctId).not.toBe("user-1");
    expect(first!.distinctId).not.toBe(second!.distinctId);
    expect(first!.kind === "capture" && first!.context).toEqual({
      org: "org-1",
      $process_person_profile: false,
    });
  });
});

describe("site admins", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.mocked(node.getSafContext).mockRestore();
  });

  it("only logs a site admin's events, signed in or on a public page", async () => {
    clearCapturedAnalyticsCalls();
    vi.stubEnv("NODE_ENV", "development");
    vi.spyOn(node, "getSafContext").mockReturnValue({
      serviceName: "example-http",
      subsystemName: "http",
      operationName: "op",
      auth: { userId: "admin-1", isAdmin: true },
    });
    const info = vi.fn();
    vi.spyOn(node, "getSafReporters").mockReturnValue({ log: { info } } as unknown as ReturnType<typeof node.getSafReporters>);
    const svc = createAnalyticsService({ type: "in-memory" });
    svc.capture({ event: "admin.only.event" });
    svc.captureAnonymous({ event: "admin.only.event" });
    expect(capturedAnalyticsCalls).toEqual([]);
    expect(info).toHaveBeenCalledTimes(2);
    expect(info).toHaveBeenCalledWith(
      "Product event from a site admin (not recorded elsewhere): admin.only.event",
      { admin_product_event: "admin.only.event" },
    );
    vi.mocked(node.getSafReporters).mockRestore();
    const metric = await client.register.getSingleMetricAsString("saf_product_events_total");
    expect(metric).not.toContain("admin.only.event");
  });
});

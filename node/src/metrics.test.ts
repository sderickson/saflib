import { afterEach, describe, expect, it, vi } from "vitest";
import client from "@prometheus-io/client";
import { collectSystemMetrics, observeDbQuery, statusClass } from "./metrics.ts";
import { setServiceName } from "./context.ts";

describe("statusClass", () => {
  it("groups status codes into classes", () => {
    expect([200, 204, 301, 404, 503].map(statusClass)).toEqual(["2xx", "2xx", "3xx", "4xx", "5xx"]);
    expect(statusClass(0)).toBe("unknown");
    expect(statusClass(42.5)).toBe("unknown");
  });
});

describe("observeDbQuery", () => {
  it("records query durations by outcome", async () => {
    // The registry is global: other tests' queries count here too.
    observeDbQuery(0, "ok");
    client.register.getSingleMetric("db_query_duration_seconds")!.reset();
    observeDbQuery(0.002, "ok");
    observeDbQuery(0.2, "error");
    const text = await client.register.getSingleMetricAsString("db_query_duration_seconds");
    expect(text).toMatch(/db_query_duration_seconds_count\{[^}]*outcome="ok"[^}]*\} 1/);
    expect(text).toMatch(/db_query_duration_seconds_count\{[^}]*outcome="error"[^}]*\} 1/);
    expect(text).toMatch(/le="0.005",[^}]*outcome="ok"[^}]*\} 1|outcome="ok",le="0.005"\} 1/);
  });
});

describe("collectSystemMetrics", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    client.register.setDefaultLabels({});
  });

  it("labels every series with the blue-green color", async () => {
    vi.stubEnv("SAF_COLOR", "green");
    setServiceName("test");
    collectSystemMetrics();
    observeDbQuery(0.01, "ok");
    expect(await client.register.getSingleMetricAsString("db_query_duration_seconds")).toMatch(/saf_color="green"/);
    expect(await client.register.metrics()).toMatch(/process_cpu_seconds_total\{[^}]*saf_color="green"/);
  });
});

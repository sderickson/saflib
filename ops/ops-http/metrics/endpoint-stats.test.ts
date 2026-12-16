import client from "@prometheus-io/client";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { digestEndpoints, pickEndpoints, processEndpointStats } from "./endpoint-stats.ts";
import { endpointTiles } from "../digest/tiles.ts";

const stat = (path: string, requests: number, p95_ms: number | null, availability_pct = 100) => ({
  method: "GET",
  path,
  requests,
  p95_ms,
  availability_pct,
});

const period = { since: "2026-11-30T12:00:00.000Z", since_deploy: false };

describe("endpoint stats", () => {
  it("reads per-route p95 and availability from this process's histogram", async () => {
    const registry = new client.Registry();
    const h = new client.Histogram({
      name: "http_request_duration_seconds",
      help: "x",
      labelNames: ["method", "path", "status_code"],
      buckets: [0.1, 1, 5],
      registers: [registry],
    });
    for (let i = 0; i < 30; i++) h.observe({ method: "get", path: "/fast", status_code: "2xx" }, 0.05);
    for (let i = 0; i < 28; i++) h.observe({ method: "post", path: "/slow", status_code: "2xx" }, 2);
    for (let i = 0; i < 2; i++) h.observe({ method: "post", path: "/slow", status_code: "5xx" }, 2);
    for (let i = 0; i < 40; i++) h.observe({ method: "get", path: "unspecified", status_code: "2xx" }, 4);

    const picked = pickEndpoints(await processEndpointStats(registry), "process", period);
    expect(picked.slowest).toMatchObject({ method: "POST", path: "/slow", requests: 30, p95_ms: 5000 });
    expect(picked.least_available).toMatchObject({ path: "/slow" });
    expect(picked.least_available!.availability_pct).toBeCloseTo(93.33, 1);
  });

  it("ignores routes with too little traffic to judge", () => {
    const picked = pickEndpoints([stat("/rare", 3, 9000, 50), stat("/busy", 100, 200, 100)], "prometheus", period);
    expect(picked.slowest?.path).toBe("/busy");
    expect(picked.least_available?.path).toBe("/busy");
  });

  it("turns them into rows: yellow over 1s / under 99.5%, red over 3s / under 99%", () => {
    const tiles = (slow: number, avail: number) =>
      endpointTiles({ source: "prometheus", ...period, slowest: stat("/a", 100, slow), least_available: stat("/b", 100, null, avail), slowest_background: null });
    expect(tiles(400, 100).map((t) => t.tone)).toEqual(["ok", "ok", "ok"]);
    expect(tiles(1500, 99.2).map((t) => t.tone)).toEqual(["warn", "warn", "ok"]);
    expect(tiles(3500, 98).map((t) => t.tone)).toEqual(["bad", "bad", "ok"]);
    expect(tiles(400, 100)[0]).toMatchObject({ label: "Performance", value: "Slowest: GET /a at p95 400 ms", always_show: true, group: "traffic" });
    expect(tiles(400, 98)[1]).toMatchObject({ label: "Reliability", value: "Most errors: GET /b at 2% 5xx" });
    expect(tiles(400, 100)[1]!.value).toBe("No 5xx errors");
    expect(endpointTiles({ source: "process", ...period, slowest: null, least_available: null, slowest_background: null })[0]!.value).toBe("Not enough traffic yet");
  });

  it("judges background work apart, against its own lines (60s, then 100s)", async () => {
    const registry = new client.Registry();
    const h = new client.Histogram({
      name: "saf_background_request_duration_seconds",
      help: "x",
      labelNames: ["method", "path", "status_code"],
      buckets: [1, 30, 60, 120],
      registers: [registry],
    });
    for (let i = 0; i < 6; i++) h.observe({ method: "post", path: "/extract", status_code: "2xx" }, 45);
    for (let i = 0; i < 2; i++) h.observe({ method: "post", path: "/rare", status_code: "2xx" }, 110);

    const background = await processEndpointStats(registry, { background: true });
    const picked = pickEndpoints([stat("/a", 100, 200)], "process", period, background);
    // The slow background route doesn't make the user-facing row slow.
    expect(picked.slowest?.path).toBe("/a");
    expect(picked.slowest_background).toMatchObject({ method: "POST", path: "/extract", requests: 6, p95_ms: 60_000 });

    const tile = (ms: number) =>
      endpointTiles({ source: "prometheus", ...period, slowest: null, least_available: null, slowest_background: stat("/extract", 6, ms) })[2]!;
    expect(tile(45_000)).toMatchObject({ key: "slowest-background", label: "Background work", tone: "ok", value: "Slowest: GET /extract at p95 45 s" });
    expect(tile(70_000).tone).toBe("warn");
    expect(tile(110_000).tone).toBe("bad");
  });

  it("says what period the rows cover", () => {
    const detail = (e: Partial<Parameters<typeof endpointTiles>[0]>) =>
      endpointTiles({ source: "prometheus", ...period, slowest: stat("/a", 100, 400), least_available: null, slowest_background: null, ...e })[0]!.detail;
    expect(detail({})).toBe("100 requests in window");
    expect(detail({ since_deploy: true })).toBe("100 requests since the last deploy");
    expect(detail({ source: "process" })).toBe("100 requests since server start");
  });

  it("counts from the last deploy when it's inside the window", async () => {
    const queries: string[] = [];
    const server = createServer((req, res) => {
      queries.push(new URL(req.url!, "http://x").searchParams.get("query")!);
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ status: "success", data: { resultType: "vector", result: [] } }));
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const config = { app: "hub", proxyUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
    const dayAgo = new Date(Date.now() - 86_400_000);

    const deployed = new Date(Date.now() - 2 * 3600_000);
    expect(await digestEndpoints(config, dayAgo, deployed)).toMatchObject({ source: "prometheus", since: deployed.toISOString(), since_deploy: true });
    expect(queries.some((q) => /\[(7199|7200|7201)s\]/.test(q))).toBe(true);

    queries.length = 0;
    const longAgo = new Date(Date.now() - 3 * 86_400_000);
    expect(await digestEndpoints(config, dayAgo, longAgo)).toMatchObject({ since: dayAgo.toISOString(), since_deploy: false });
    expect(queries.some((q) => /\[(86399|86400|86401)s\]/.test(q))).toBe(true);
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });
});

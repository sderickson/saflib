import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Answers the coverage check with `evaluations` (or fails), recording queries.
let server: Server;
let proxyUrl: string;
let evaluations: string | "fail" = "0";
let queries: string[] = [];

beforeAll(async () => {
  server = createServer((req, res) => {
    queries.push(new URL(req.url!, "http://x").searchParams.get("query")!);
    if (evaluations === "fail") {
      res.statusCode = 503;
      res.end("down");
      return;
    }
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ status: "success", data: { resultType: "vector", result: [{ metric: {}, value: [0, evaluations] }] } }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  proxyUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

// What's covered is remembered per process, so each test starts afresh.
async function load() {
  vi.resetModules();
  return import("./recorded.ts");
}

const end = 1_796_000_000;
const DAY = 86_400;

beforeEach(() => {
  queries = [];
});

describe("requestIncrease", () => {
  it("sums the recorded five-minute totals, or takes increase() of the raw series", async () => {
    const { requestIncrease } = await load();
    expect(requestIncrease("recorded", "bucket", "86400s", { matchers: 'path!="unspecified"', offset: "86400s" })).toBe(
      'sum_over_time(saf:http_request_duration_seconds_bucket:increase5m{path!="unspecified"}[86400s] offset 86400s)',
    );
    expect(requestIncrease("raw", "count", "3600s")).toBe("increase(http_request_duration_seconds_count[3600s])");
  });
});

describe("requestSeriesFor", () => {
  it("reads the raw series for short windows, without asking", async () => {
    const { requestSeriesFor } = await load();
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - 1800, end)).toBe("raw");
    expect(queries).toEqual([]);
  });

  it("reads the recorded totals once they cover the window, and remembers", async () => {
    const { requestSeriesFor } = await load();
    evaluations = String(DAY / 300 - 1); // one restart's worth missing
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - DAY, end)).toBe("recorded");
    expect(queries).toEqual(["max(count_over_time(saf:http_request_duration_seconds_count:increase5m[86400s]))"]);
    // A shorter window inside what's covered, later: no need to ask.
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - DAY + 3600, end + 3600)).toBe("recorded");
    expect(queries).toHaveLength(1);
  });

  it("falls back to the raw series until the totals cover the window, asking again after a while", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const { requestSeriesFor } = await load();
    evaluations = String(DAY / 300 / 2); // the rules have run half a day
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - DAY, end)).toBe("raw");
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - DAY, end)).toBe("raw");
    expect(queries).toHaveLength(1);
    vi.advanceTimersByTime(6 * 60_000);
    evaluations = String(DAY / 300);
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - DAY, end)).toBe("recorded");
    expect(queries).toHaveLength(2);
    vi.useRealTimers();
  });

  it("reads the raw series when the check fails", async () => {
    const { requestSeriesFor } = await load();
    evaluations = "fail";
    expect(await requestSeriesFor({ app: "hub", proxyUrl }, end - DAY, end)).toBe("raw");
  });
});

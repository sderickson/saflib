import { describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { setServiceName } from "@saflib/node";
import promBundle from "express-prom-bundle";
import { markInternal } from "../markInternal.ts";
import { BACKGROUND_REQUEST_HISTOGRAM as BACKGROUND_HISTOGRAM } from "@saflib/node";
import { metricsMiddleware } from "./metrics.ts";

describe("HTTP metrics", () => {
  it("records standard latency buckets with status classes", async () => {
    setServiceName("metrics-test");
    const app = express();
    app.use(...metricsMiddleware);
    app.get("/ok", (_req, res) => {
      res.status(201).end();
    });
    app.get("/missing", (_req, res) => {
      res.status(404).end();
    });

    // Other test files in the worker share the registry; start this
    // histogram empty so only these requests' series are in it.
    promBundle.promClient.register.getSingleMetric("http_request_duration_seconds")?.reset();
    await request(app).get("/ok").expect(201);
    await request(app).get("/missing").expect(404);
    const text = (await request(app).get("/metrics").expect(200)).text;

    const buckets = text
      .split("\n")
      .filter((l) => l.startsWith("http_request_duration_seconds_bucket") && l.includes('status_code="2xx"'))
      .map((l) => /le="([^"]+)"/.exec(l)?.[1]);
    expect(buckets).toEqual([
      "0.005", "0.01", "0.025", "0.05", "0.1", "0.25", "0.5", "1", "2.5", "5", "10", "30", "+Inf",
    ]);
    expect(text).toMatch(/status_code="4xx"/);
    expect(text).not.toMatch(/status_code="201"|status_code="404"/);
  });

  it("leaves streaming (server-sent events) responses out of request metrics", async () => {
    setServiceName("metrics-test");
    const app = express();
    app.use(...metricsMiddleware);
    app.get("/stream", (_req, res) => {
      res.setHeader("Content-Type", "text/event-stream");
      res.write("data: hello\n\n");
      setTimeout(() => res.end(), 20);
    });
    app.get("/quick", (_req, res) => {
      res.status(200).end();
    });
    const requestCount = async () =>
      (await request(app).get("/metrics").expect(200)).text
        .split("\n")
        .filter((l) => l.startsWith("http_request_duration_seconds_count"))
        .reduce((sum, l) => sum + Number(l.split(" ").at(-1)), 0);

    const before = await requestCount();
    await request(app).get("/stream").expect(200);
    expect(await requestCount()).toBe(before);
    await request(app).get("/quick").expect(200);
    expect(await requestCount()).toBe(before + 1);
  });

  it("times internal-listener requests as background work, with long buckets", async () => {
    setServiceName("metrics-test");
    const app = express();
    app.use(...metricsMiddleware);
    app.post("/jobs-delivery", (_req, res) => {
      res.status(200).end();
    });
    promBundle.promClient.register.getSingleMetric(BACKGROUND_HISTOGRAM)?.reset();
    promBundle.promClient.register.getSingleMetric("http_request_duration_seconds")?.reset();

    await request(markInternal(app)).post("/jobs-delivery").expect(200);
    const text = (await request(app).get("/metrics").expect(200)).text;
    const lines = text.split("\n");

    const background = lines.filter((l) => l.startsWith(`${BACKGROUND_HISTOGRAM}_bucket`));
    expect(background.map((l) => /le="([^"]+)"/.exec(l)?.[1])).toEqual([
      "0.1", "0.5", "1", "2.5", "5", "10", "30", "60", "90", "120", "300", "+Inf",
    ]);
    expect(lines.find((l) => l.startsWith(`${BACKGROUND_HISTOGRAM}_count`))).toMatch(
      /method="POST".*status_code="2xx".* 1$/,
    );
    // Not in the request histogram the latency numbers and alerts read.
    expect(lines.some((l) => l.startsWith("http_request_duration_seconds_count") && l.includes("POST"))).toBe(false);
  });
});

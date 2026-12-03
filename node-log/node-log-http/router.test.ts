import { describe, it, expect, beforeEach, afterEach } from "vitest";
import express from "express";
import request from "supertest";
import { createErrorMiddleware } from "@saflib/express";
import {
  enableDevLogBuffer,
  resetDevLogBufferForTests,
  createDevLogBufferTransport,
} from "@saflib/node-log-service/lib/devLogBuffer";
import { createDevLogsRouter } from "./router.ts";

describe("createDevLogsRouter", () => {
  const originalDeployment = process.env.DEPLOYMENT_NAME;

  beforeEach(() => {
    resetDevLogBufferForTests();
    process.env.DEPLOYMENT_NAME = "development";
    enableDevLogBuffer({ capacity: 100 });
    const transport = createDevLogBufferTransport();
    transport.log({ level: "info", message: "hello" }, () => {});
  });

  afterEach(() => {
    resetDevLogBufferForTests();
    if (originalDeployment === undefined) {
      delete process.env.DEPLOYMENT_NAME;
    } else {
      process.env.DEPLOYMENT_NAME = originalDeployment;
    }
  });

  function makeApp() {
    const app = express();
    app.use(createDevLogsRouter());
    app.use(createErrorMiddleware());
    return app;
  }

  it("returns buffered logs in development", async () => {
    const res = await request(makeApp()).get("/dev/logs").expect(200);
    expect(res.body.logs).toHaveLength(1);
    expect(res.body.logs[0].message).toBe("hello");
  });

  it("returns 500 outside development (mis-mounted dev handler)", async () => {
    process.env.DEPLOYMENT_NAME = "production";
    await request(makeApp()).get("/dev/logs").expect(500);
  });

  it("returns 503 when buffer is disabled", async () => {
    resetDevLogBufferForTests();
    await request(makeApp()).get("/dev/logs").expect(503);
  });
});

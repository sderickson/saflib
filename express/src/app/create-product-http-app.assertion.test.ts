import express from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { asOpenApiDocument } from "@saflib/openapi";
import { getSafContext } from "@saflib/node";
import { createProductHttpApp } from "./create-product-http-app.ts";
import { createScopedMiddleware } from "../middleware/composition.ts";
import { markInternal } from "../markInternal.ts";
import { makeAssertionHeaders } from "../vitest-helpers.ts";

const TEST_KEYS = `test:${Buffer.from("product-app-assertion-secret").toString("base64")}`;

const spec = asOpenApiDocument({
  openapi: "3.1.0",
  info: { title: "job-target", version: "1.0.0" },
  paths: {
    "/sync": {
      post: {
        operationId: "syncThings",
        tags: ["background"],
        security: [{ session: [] }],
        responses: { "200": { description: "ok", content: { "application/json": { schema: { type: "object", additionalProperties: true } } } } },
      },
    },
  },
});

const syncRouter = () => {
  const router = express.Router();
  router.post("/sync", ...createScopedMiddleware({ apiSpec: spec }), (_req, res) => {
    res.json({ userId: getSafContext().auth?.userId ?? null });
  });
  return router;
};

describe("createProductHttpApp, internal calls", () => {
  beforeEach(() => {
    vi.stubEnv("SAF_INTERNAL_ASSERTION_KEYS", TEST_KEYS);
    vi.stubEnv("KRATOS_ADMIN_API_URL", "http://kratos:4434");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ id: "user-1", state: "active", traits: { email: "u@example.com" }, verifiable_addresses: [{ via: "email", verified: true }] }),
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("lets a job delivery's identity assertion past the session gate to its operation's security", async () => {
    const app = createProductHttpApp({ mounts: [{ kind: "router", createRouter: syncRouter }], isPublicRoute: () => false });
    const headers = makeAssertionHeaders({ userId: "user-1", mfaCompleted: true }, { operationId: "syncThings", requestId: "r1" });

    const res = await request(markInternal(app)).post("/sync").set(headers).send({});
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: "user-1" });

    // The same header on the public listener is ignored, so the gate still applies.
    expect((await request(app).post("/sync").set(headers).send({})).status).toBe(401);
  });
});

import { afterAll, describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
import { createToken, opsDb } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { createApp } from "./http.ts";
import { registerRoute as registerOpsRoute } from "./handlers/_register-route.ts";

// A product's own ops route, as its spec package would describe it.
const productSpec = {
  openapi: "3.1.0",
  info: { title: "Product ops", version: "1.0.0" },
  components: {
    securitySchemes: {
      session: { type: "apiKey", in: "header", name: "x-user-id" },
      "ops-token": { type: "http", scheme: "bearer" },
    },
  },
  paths: {
    "/ops/widgets": {
      get: {
        operationId: "listOpsWidgets",
        security: [{ "ops-token": ["ops:read"] }, { session: ["site-admin"] }],
        responses: {
          "200": {
            description: "Widgets.",
            content: { "application/json": { schema: { type: "object" } } },
          },
        },
      },
    },
  },
} as unknown as Parameters<typeof registerOpsRoute>[1];

describe("createOpsRouter routers (a product's own ops routes)", () => {
  const dbKey = opsDb.connect();
  const productRouter = express.Router();
  registerOpsRoute(productRouter, productSpec, (_req, res) => {
    res.json({ widgets: ["w1"] });
  });
  const app = createApp({ dbKey, routers: [productRouter] });

  afterAll(() => opsDb.disconnect(dbKey));

  it("serves the route to an ops token with the scope", async () => {
    const t = await throwError(createToken(dbKey, { name: "t", scopes: ["ops:read"], createdBy: null, expiresAt: null }));
    const res = await request(app).get("/ops/widgets").set("authorization", `Bearer ${t.token}`).expect(200);
    expect(res.body).toEqual({ widgets: ["w1"] });
  });

  it("refuses no token, and a token without the scope", async () => {
    await request(app).get("/ops/widgets").expect(401);
    const t = await throwError(
      createToken(dbKey, { name: "t", scopes: ["ops:exchange"], createdBy: null, expiresAt: null }),
    );
    await request(app).get("/ops/widgets").set("authorization", `Bearer ${t.token}`).expect(403);
  });

  it("serves a site admin's session and refuses other users", async () => {
    await request(app).get("/ops/widgets").set(makeAdminHeaders()).expect(200);
    await request(app).get("/ops/widgets").set(makeUserHeaders()).expect(403);
  });
});

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createAccessRouter } from "./index.ts";

describe("getOpsAccess", () => {
  let ctx: SlimRouteTestContext;

  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createAccessRouter);
  });

  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("describes only the caller", async () => {
    expect((await request(ctx.app).get("/ops/access").expect(200)).body).toEqual({
      access: { signed_in: false, site_admin: false, mfa_completed: false },
    });
    expect((await request(ctx.app).get("/ops/access").set(makeUserHeaders()).expect(200)).body.access).toMatchObject({
      signed_in: true,
      site_admin: false,
    });
    const admin = await request(ctx.app).get("/ops/access").set(makeAdminHeaders()).expect(200);
    expect(admin.body.access).toEqual({ signed_in: true, site_admin: true, mfa_completed: true });
    expect(admin.headers["cache-control"]).toMatch(/no-store/);
  });
});

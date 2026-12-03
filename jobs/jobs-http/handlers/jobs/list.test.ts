import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { makeAdminHeaders, makeUserHeaders } from "@saflib/express";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createJobsAdminRouter } from "./index.ts";

describe("listJobs", () => {
  let ctx: SlimRouteTestContext;

  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createJobsAdminRouter);
  });

  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("lists jobs for site admins only", async () => {
    const response = await request(ctx.app).get("/jobs").set(makeAdminHeaders()).expect(200);
    expect(response.body.jobs).toEqual([]);
    await request(ctx.app).get("/jobs").set(makeUserHeaders()).expect(403);
  });
});

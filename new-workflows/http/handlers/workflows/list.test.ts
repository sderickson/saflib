import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import {
  acquireRouterSlimRouteTest,
  releaseSlimRouteTest,
  type SlimRouteTestContext,
} from "#test/slim-route-test.ts";
import { createWorkflowsRouter } from "./index.ts";

describe("listWorkflows", () => {
  let ctx: SlimRouteTestContext;

  beforeAll(() => {
    ctx = acquireRouterSlimRouteTest(createWorkflowsRouter);
  });

  afterAll(() => {
    releaseSlimRouteTest(ctx.lease);
  });

  it("lists the registered workflows", async () => {
    const response = await request(ctx.app).get("/api/workflows").expect(200);
    expect(response.body.workflows).toEqual([
      expect.objectContaining({ id: "example/hello", source: "code" }),
    ]);
  });
});

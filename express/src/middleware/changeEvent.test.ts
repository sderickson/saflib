import { describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import type { ChangeEmitter, ChangeEvent } from "@saflib/notify";
import { safContextStorage, type SafContext } from "@saflib/node";
import {
  createChangeEventMiddleware,
  DEFERRED_CHANGE_EVENT_HEADER,
  readDeferredChangeEvent,
} from "./changeEvent.ts";

function mockEmitter() {
  const published: ChangeEvent[] = [];
  const emitter: ChangeEmitter = {
    publish: vi.fn((event: ChangeEvent) => {
      published.push(event);
    }),
    subscribe: vi.fn(() => () => {}),
    getEventsAfter: vi.fn(() => []),
  };
  return { emitter, published };
}

function buildApp(options: {
  emitter: ChangeEmitter;
  getChannelId?: (req: express.Request) => string | undefined | null;
  skipOperationIds?: ReadonlySet<string> | readonly string[];
  method?: "get" | "post" | "patch" | "delete";
  status?: number;
  /** Defaults to `updateMatter`. Pass `null` to omit openapi.schema.operationId. */
  operationId?: string | null;
  routePath?: string;
  /** Run each request as this job's delivery (sets `jobId` in the SAF context). */
  jobId?: string;
}) {
  const app = express();
  if (options.jobId) {
    const jobId = options.jobId;
    app.use((_req, _res, next) => {
      safContextStorage.run({ requestId: "req-1", jobId } as SafContext, next);
    });
  }
  app.use(
    createChangeEventMiddleware({
      emitter: options.emitter,
      getChannelId: options.getChannelId ?? (() => "org:1"),
      skipOperationIds: options.skipOperationIds,
    }),
  );

  const method = options.method ?? "post";
  const routePath = options.routePath ?? "/matters/:matterId";
  const status = options.status ?? 200;
  const operationId =
    options.operationId === null
      ? undefined
      : (options.operationId ?? "updateMatter");

  app[method](routePath, (req, res) => {
    if (operationId !== undefined) {
      req.openapi = {
        schema: { operationId },
      } as express.Request["openapi"];
    }
    res.status(status).json({ ok: true });
  });

  return app;
}

describe("createChangeEventMiddleware", () => {
  it("publishes on 2xx POST with operation_id, params, and channel_id", async () => {
    const { emitter, published } = mockEmitter();
    const app = buildApp({
      emitter,
      method: "post",
      status: 200,
      routePath: "/matters/:matterId",
    });

    await request(app).post("/matters/m-42").expect(200);

    expect(emitter.publish).toHaveBeenCalledTimes(1);
    expect(published[0]).toEqual({
      operation_id: "updateMatter",
      params: { matterId: "m-42" },
      channel_id: "org:1",
    });
  });

  it("publishes on 2xx PATCH and DELETE", async () => {
    const { emitter: patchEmitter, published: patchPublished } = mockEmitter();
    const patchApp = buildApp({
      emitter: patchEmitter,
      method: "patch",
      operationId: "patchThing",
    });
    await request(patchApp).patch("/matters/a").expect(200);
    expect(patchPublished[0]?.operation_id).toBe("patchThing");

    const { emitter: deleteEmitter, published: deletePublished } =
      mockEmitter();
    const deleteApp = buildApp({
      emitter: deleteEmitter,
      method: "delete",
      operationId: "deleteThing",
    });
    await request(deleteApp).delete("/matters/a").expect(200);
    expect(deletePublished[0]?.operation_id).toBe("deleteThing");
  });

  it("skips GET requests", async () => {
    const { emitter } = mockEmitter();
    const app = buildApp({ emitter, method: "get" });

    await request(app).get("/matters/m-1").expect(200);

    expect(emitter.publish).not.toHaveBeenCalled();
  });

  it("skips non-2xx responses", async () => {
    const { emitter } = mockEmitter();
    const app = buildApp({ emitter, status: 400 });

    await request(app).post("/matters/m-1").expect(400);

    expect(emitter.publish).not.toHaveBeenCalled();
  });

  it("skips when operationId is missing", async () => {
    const { emitter } = mockEmitter();
    const app = buildApp({ emitter, operationId: null });

    await request(app).post("/matters/m-1").expect(200);

    expect(emitter.publish).not.toHaveBeenCalled();
  });

  it("skips configured skipOperationIds", async () => {
    const { emitter } = mockEmitter();
    const app = buildApp({
      emitter,
      skipOperationIds: ["cspViolations"],
      operationId: "cspViolations",
    });

    await request(app).post("/matters/m-1").expect(200);

    expect(emitter.publish).not.toHaveBeenCalled();
  });

  it("skips when getChannelId returns empty", async () => {
    const { emitter } = mockEmitter();
    const app = buildApp({
      emitter,
      getChannelId: () => undefined,
    });

    await request(app).post("/matters/m-1").expect(200);

    expect(emitter.publish).not.toHaveBeenCalled();
  });

  it("accepts skipOperationIds as a Set", async () => {
    const { emitter } = mockEmitter();
    const app = buildApp({
      emitter,
      skipOperationIds: new Set(["noisyOp"]),
      operationId: "noisyOp",
    });

    await request(app).post("/matters/m-1").expect(200);

    expect(emitter.publish).not.toHaveBeenCalled();
  });

  describe("job deliveries", () => {
    it("returns the event in a response header instead of publishing", async () => {
      const { emitter } = mockEmitter();
      const app = buildApp({ emitter, jobId: "job-1", routePath: "/matters/:matterId" });

      const response = await request(app).post("/matters/m-42").expect(200);

      expect(emitter.publish).not.toHaveBeenCalled();
      const headers = new Headers({
        [DEFERRED_CHANGE_EVENT_HEADER]: response.headers[DEFERRED_CHANGE_EVENT_HEADER],
      });
      expect(readDeferredChangeEvent(headers)).toEqual({
        operation_id: "updateMatter",
        params: { matterId: "m-42" },
        channel_id: "org:1",
      });
    });

    it("returns the event for a failed delivery too, so its outcome reaches clients", async () => {
      const { emitter } = mockEmitter();
      const app = buildApp({ emitter, jobId: "job-1", status: 500 });

      const response = await request(app).post("/matters/m-1").expect(500);

      expect(emitter.publish).not.toHaveBeenCalled();
      expect(response.headers[DEFERRED_CHANGE_EVENT_HEADER]).toBeTruthy();
    });

    it("adds no header when there is no channel", async () => {
      const { emitter } = mockEmitter();
      const app = buildApp({ emitter, jobId: "job-1", getChannelId: () => undefined });

      const response = await request(app).post("/matters/m-1").expect(200);

      expect(response.headers[DEFERRED_CHANGE_EVENT_HEADER]).toBeUndefined();
    });
  });
});

describe("readDeferredChangeEvent", () => {
  it("ignores a missing or malformed header", () => {
    expect(readDeferredChangeEvent(new Headers())).toBeUndefined();
    expect(
      readDeferredChangeEvent(new Headers({ [DEFERRED_CHANGE_EVENT_HEADER]: "not-base64-json" })),
    ).toBeUndefined();
  });
});

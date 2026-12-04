import { describe, expect, it } from "vitest";
import { addTransport } from "@saflib/node";
import request from "supertest";
import { createToken, opsDb } from "@saflib/ops-db";
import { createPersistentLogTransport, listLogs, logsDb } from "@saflib/node-log-db";
import { throwError } from "@saflib/utils";
import { createApp } from "../../http.ts";

const caddy502 = JSON.stringify({
  level: "error",
  ts: 1796363000.5,
  logger: "http.log.access.log0",
  msg: "handled request",
  request: { method: "GET", host: "api.example.com", uri: "/things/1?token=abc", headers: {} },
  status: 502,
  duration: 0.012,
  request_id: "11111111-2222-3333-4444-555555555555",
});
const caddy200 = JSON.stringify({
  ts: 1796363001,
  logger: "http.log.access.log0",
  request: { method: "GET", host: "app.example.com", uri: "/" },
  status: 200,
  duration: 0.003,
});
const kratosWarn = JSON.stringify({
  level: "warning",
  msg: "courier could not send message",
  time: "2026-12-01T10:00:00Z",
  service_name: "Ory Kratos",
});

describe("POST /ops/logs/ingest", () => {
  it("needs ops:logs-ingest, then keeps what's worth keeping", async () => {
    const dbKey = opsDb.connect();
    const logsDbKey = logsDb.connect();
    const app = createApp({ dbKey, logsDbKey });
    const read = await throwError(createToken(dbKey, { name: "r", scopes: ["ops:read"], createdBy: null }));
    const ingest = await throwError(
      createToken(dbKey, { name: "vector", scopes: ["ops:logs-ingest"], createdBy: null }),
    );
    const body = {
      lines: [
        { source: "caddy", ts: "2026-12-01T10:00:00Z", line: caddy502 },
        { source: "caddy", ts: "2026-12-01T10:00:01Z", line: caddy200 },
        { source: "kratos", ts: "2026-12-01T10:00:02Z", line: kratosWarn },
      ],
    };

    await request(app).post("/ops/logs/ingest").set("authorization", `Bearer ${read.token}`).send(body).expect(403);
    const res = await request(app)
      .post("/ops/logs/ingest")
      .set("authorization", `Bearer ${ingest.token}`)
      .send(body)
      .expect(200);
    expect(res.body).toEqual({ received: 3, kept: 2 });

    const edge = await throwError(listLogs(logsDbKey, { contextId: "11111111-2222-3333-4444-555555555555" }));
    expect(edge.entries).toHaveLength(1);
    expect(edge.entries[0]).toMatchObject({ service_name: "caddy", level: "error" });
    const kratos = await throwError(listLogs(logsDbKey, { service: "kratos" }));
    expect(kratos.entries[0]).toMatchObject({ level: "warn", message: "courier could not send message" });
  });

  it("404s when logs aren't persisted", async () => {
    const dbKey = opsDb.connect();
    const app = createApp({ dbKey });
    const t = await throwError(createToken(dbKey, { name: "v", scopes: ["ops:logs-ingest"], createdBy: null }));
    await request(app)
      .post("/ops/logs/ingest")
      .set("authorization", `Bearer ${t.token}`)
      .send({ lines: [] })
      .expect(404);
  });

  it("doesn't log an ops api call line for each post (they come every few seconds)", async () => {
    const dbKey = opsDb.connect();
    const logsDbKey = logsDb.connect();
    const transport = createPersistentLogTransport({ getDbKey: () => logsDbKey, flushIntervalMs: 60_000 });
    addTransport(transport);
    const app = createApp({ dbKey, logsDbKey });
    const ingest = await throwError(
      createToken(dbKey, { name: "vector", scopes: ["ops:logs-ingest"], createdBy: null }),
    );
    const read = await throwError(createToken(dbKey, { name: "r", scopes: ["ops:read"], createdBy: null }));
    const opsApiCalls = async () => {
      transport.flush();
      const { entries } = await throwError(listLogs(logsDbKey, {}));
      return entries.filter((e) => e.message === "ops api call").length;
    };

    await request(app)
      .post("/ops/logs/ingest")
      .set("authorization", `Bearer ${ingest.token}`)
      .send({ lines: [{ source: "kratos", line: kratosWarn }] })
      .expect(200);
    expect(await opsApiCalls()).toBe(0);
    await request(app).get("/ops/health").set("authorization", `Bearer ${read.token}`).expect(200);
    expect(await opsApiCalls()).toBe(1);
  });
});

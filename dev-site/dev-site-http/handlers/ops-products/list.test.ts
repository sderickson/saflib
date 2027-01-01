import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import type { OpsProduct } from "@saflib/dev-site-spec";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { createOpsProductsRouter } from "./index.ts";

const TOKEN = "safops_test-token";
const tile = { key: "health", group: "system", label: "Health checks", value: "All pass", detail: "", tone: "ok" };
const digest = (attention: object[] = []) => ({ digest: { summary: { attention }, tiles: [tile] } });

/** What the fake products were asked for. */
const seen: string[] = [];

/** A product's ops API that gives `body` for its digest, to the right token only. */
async function fakeProduct(status: number, body: unknown): Promise<Server> {
  const server = createServer((req, res) => {
    const allowed = req.headers.authorization === `Bearer ${TOKEN}`;
    seen.push(`${req.method} ${req.url}`);
    if (req.url?.startsWith("/ops/logs")) {
      res.writeHead(200).end();
      return;
    }
    const deploys = { deploys: [{ started_at: "2026-01-02T00:00:00.000Z", released_at: null, commit_root: "abc123" }] };
    res.writeHead(allowed ? status : 401, { "content-type": "application/json" });
    res.end(JSON.stringify(req.url?.startsWith("/ops/deploys") ? deploys : body));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return server;
}

const origin = (server: Server) => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

describe("listOpsProducts", () => {
  let dir: string;
  let lease: DevSiteHttpAppLease;
  const servers: Server[] = [];

  const app = (ops_dir?: string) =>
    createDevSiteHttpApp({ ops_dir, mounts: [{ kind: "router", createRouter: createOpsProductsRouter }] });

  beforeAll(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "ops-products-"));
    const products: { id: string; name: string; repo: string; api: string; admin: string | null }[] = [];
    const add = async (id: string, api: string, session: object | null = {}) => {
      products.push({ id, name: id, repo: id, api, admin: null });
      if (session) {
        const saved = { api, token: TOKEN, expires_at: "2999-01-01T00:00:00.000Z", scopes: ["ops:read"], ...session };
        await writeFile(path.join(dir, `${id}.json`), JSON.stringify(saved));
      }
    };
    const serve = async (status: number, body: unknown) => {
      const server = await fakeProduct(status, body);
      servers.push(server);
      return origin(server);
    };
    const healthy = await serve(200, digest());
    await add("healthy", healthy);
    await add("troubled", await serve(200, digest([{ kind: "issues", key: "issues", summary: "1 open issue", tone: "bad" }])));
    await add("down", await serve(502, {}));
    await add("old", await serve(404, {}));
    await add("expired", healthy, { expires_at: "2020-01-01T00:00:00.000Z" });
    await add("revoked", healthy, { token: "safops_other" });
    await add("moved", healthy, { api: "http://127.0.0.1:1" });
    await add("never", healthy, null);
    const closed = await fakeProduct(200, {});
    const closedOrigin = origin(closed);
    await new Promise((resolve) => closed.close(resolve));
    await add("gone", closedOrigin);
    await writeFile(path.join(dir, "products.json"), JSON.stringify({ products }));
    lease = app(dir);
  });

  afterAll(async () => {
    releaseSlimRouteTest(lease);
    for (const server of servers) server.close();
    await rm(dir, { recursive: true, force: true });
  });

  it("gives every product a row whatever its API does, worst first", async () => {
    const response = await request(lease.app).get("/api/ops/products");
    expect(response.status).toBe(200);
    expect(response.body.configured).toBe(true);
    const products = response.body.products as OpsProduct[];
    expect(products.slice(0, 3).map((p) => p.id)).toEqual(["down", "gone", "troubled"]);
    expect(products.at(-1)!.id).toBe("healthy");
    expect(Object.fromEntries(products.map((p) => [p.id, p.state]))).toEqual({
      healthy: "ok",
      troubled: "ok",
      down: "unreachable",
      gone: "unreachable",
      old: "error",
      expired: "signed-out",
      revoked: "signed-out",
      moved: "signed-out",
      never: "signed-out",
    });
    expect(products.at(-1)).toMatchObject({
      tone: "ok",
      tiles: [tile],
      last_deploy: { at: "2026-01-02T00:00:00.000Z", commit: "abc123", compared: null },
    });
  });

  it("says which saflib each product's repository has, when the runner knows", async () => {
    const saflib = { commit: "abc", date: "2026-01-02T00:00:00Z", subject: "Mask codes", behind: 2, days_behind: 1 };
    const runner = new RunnerClient("/nowhere");
    runner.list = async () => ({ jobs: [], deleted: [], targets: [{ id: "repo", name: "repo", products: [{ id: "healthy", name: "Healthy" }], stacks: [], saflib }] });
    const withRunner = createDevSiteHttpApp({ ops_dir: dir, runner, mounts: [{ kind: "router", createRouter: createOpsProductsRouter }] });
    const { products } = (await request(withRunner.app).get("/api/ops/products")).body as { products: OpsProduct[] };
    expect(products.find(({ id }) => id === "healthy")!.saflib).toEqual(saflib);
    expect(products.find(({ id }) => id === "troubled")!.saflib).toBeNull();
    releaseSlimRouteTest(withRunner);
  });

  it("never returns a token", async () => {
    const response = await request(lease.app).get("/api/ops/products");
    expect(response.text).not.toContain("safops_");
  });

  describe("a product's own ops routes", () => {
    const get = (rest: string) => request(lease.app).get(`/api/ops/products/${rest}`);

    it("passes a GET on, with its query, and its answer back", async () => {
      const response = await get("healthy/ops/digest?since=yesterday");
      expect(response.status).toBe(200);
      expect(response.body).toEqual(digest());
      expect(seen).toContain("GET /ops/digest?since=yesterday");
      expect(response.text).not.toContain("safops_");
    });

    it("only reaches the ops routes its pages read, however the path is written", async () => {
      const before = seen.length;
      for (const rest of ["healthy/ops/access", "healthy/ops/../users", "healthy/ops/%2e%2e/users", "healthy/ops/alerts/../../users", "healthy/ops//evil.test/ops/alerts", "nobody/ops/alerts"]) {
        expect((await get(rest)).status, rest).toBe(404);
      }
      expect(seen).toHaveLength(before);
    });

    it("changes nothing on a product", async () => {
      const before = seen.length;
      const response = await request(lease.app).post("/api/ops/products/healthy/ops/alerts/a1/ack").send({});
      expect(response.status).toBe(404);
      expect(seen).toHaveLength(before);
    });

    it("says what's wrong without a 401, which would read as the dev site's own", async () => {
      expect((await get("expired/ops/alerts")).status).toBe(403);
      expect((await get("revoked/ops/alerts")).status).toBe(403);
      expect((await get("gone/ops/alerts")).status).toBe(504);
      expect((await get("healthy/ops/logs")).status).toBe(502);
    });
  });

  it("says so when the dev site has no product list", async () => {
    const bare = app();
    const response = await request(bare.app).get("/api/ops/products");
    expect(response.body).toEqual({ configured: false, products: [] });
    releaseSlimRouteTest(bare);
  });
});

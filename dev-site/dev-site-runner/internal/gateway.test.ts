import { mkdtemp, rm, writeFile } from "node:fs/promises";
import http, { type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createGateway } from "./gateway.ts";

const listen = async (server: Server) => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return (server.address() as AddressInfo).port;
};

describe("createGateway", () => {
  let dir: string;
  let product: Server;
  let gateway: Server;
  let port: number;
  const seen: string[] = [];
  const session = (over: object = {}) => {
    const api = `http://127.0.0.1:${(product.address() as AddressInfo).port}`;
    const saved = { api, token: "safops_test", expires_at: "2999-01-01T00:00:00.000Z", ...over };
    return writeFile(path.join(dir, "shop.json"), JSON.stringify(saved));
  };

  beforeAll(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "gateway-"));
    product = http.createServer((req, res) => {
      seen.push(`${req.method} ${req.url} ${req.headers.authorization}`);
      res.writeHead(200, { "content-type": "application/json" }).end('{"issues":[]}');
    });
    await listen(product);
    await session();
    gateway = createGateway({ allowHosts: ["registry.npmjs.org"], opsSessionFiles: { shop: path.join(dir, "shop.json") } });
    port = await listen(gateway);
  });
  afterAll(async () => {
    gateway.close();
    product.close();
    await rm(dir, { recursive: true, force: true });
  });

  /** Sends the path as written; `fetch` would tidy it first. */
  const send = (path: string, method = "GET") =>
    new Promise<{ status: number; body: string }>((resolve, reject) => {
      const req = http.request({ port, path, method }, (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => resolve({ status: res.statusCode!, body }));
      });
      req.on("error", reject).end();
    });

  const connect = (target: string) =>
    new Promise<number>((resolve, reject) => {
      const req = http.request({ port, method: "CONNECT", path: target });
      req.on("connect", (res, socket) => {
        socket.destroy();
        resolve(res.statusCode!);
      });
      req.on("error", reject).end();
    });

  it("reads the product's ops API with the token, which the job never sees", async () => {
    const response = await send("/shop/ops/issues?status=open");
    expect(response).toEqual({ status: 200, body: '{"issues":[]}' });
    expect(seen.at(-1)).toBe("GET /ops/issues?status=open Bearer safops_test");
  });

  it("refuses everything else, however it's written", async () => {
    const before = seen.length;
    for (const target of ["/", "/shop/ops/access", "/shop/ops/../users", "/shop/ops/%2e%2e/users", "//evil.test/ops/issues", "http://evil.test/shop/ops/issues", "/shop/admin/ops-tokens", "/blog/ops/issues", "/constructor/ops/issues", "/ops/issues"]) {
      expect((await send(target)).status, target).toBe(404);
    }
    expect((await send("/shop/ops/issues/i1/resolve", "POST")).status).toBe(403);
    expect(seen).toHaveLength(before);
  });

  it("passes HTTPS through only to the allowed hosts", async () => {
    for (const target of ["github.com:443", "registry.npmjs.org:22", "registry.npmjs.org.evil.test:443", "127.0.0.1:443", "host.docker.internal:3098"]) {
      expect(await connect(target), target).toBe(403);
    }
  });

  it("says so when the sign-in has expired", async () => {
    await session({ expires_at: "2020-01-01T00:00:00.000Z" });
    const response = await send("/shop/ops/issues");
    expect(response.status).toBe(503);
    expect(response.body).toContain("expired");
    await session();
  });
});

import { describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { createSharing } from "./sharing.ts";

function app() {
  const inner = express();
  inner.get("/api/thing", (_req, res) => res.json({ ok: true }));
  inner.get("/api/ops/products", (_req, res) => res.json({ products: [] }));
  inner.post("/api/thing", (_req, res) => res.json({ changed: true }));
  return createSharing(inner, { hostPort: 4098 });
}

const flip = (main: express.Express, on: boolean) =>
  request(main).put("/api/sharing").set("X-Requested-With", "XMLHttpRequest").send({ on });

describe("createSharing", () => {
  it("serves everything on the main listener", async () => {
    const { main } = app();
    expect((await request(main).get("/api/thing")).body).toEqual({ ok: true });
    expect((await request(main).post("/api/thing")).body).toEqual({ changed: true });
    expect((await request(main).get("/api/sharing")).body).toEqual({ on: false, read_only: false, host_port: 4098 });
  });

  it.each(["localhost:3098", "127.0.0.1:3098", "[::1]:3098", "dev.docker.localhost"])("answers to %s", async (host) => {
    expect((await request(app().main).get("/api/thing").set("Host", host)).status).toBe(200);
  });

  it.each(["evil.example:3098", "localhost.evil.example", "evil-localhost"])("doesn't answer to %s", async (host) => {
    const { main } = app();
    expect((await request(main).get("/api/thing").set("Host", host)).status).toBe(403);
    expect((await request(main).post("/api/thing").set("Host", host).set("X-Forwarded-Host", "localhost")).status).toBe(403);
    expect((await flip(main, true).set("Host", host)).status).toBe(403);
  });

  it.each<Record<string, string>>([
    { "Sec-Fetch-Site": "cross-site", Origin: "http://shop.docker.localhost:8100" },
    { "Sec-Fetch-Site": "same-site" },
    { Origin: "http://shop.docker.localhost:8100" },
    { Origin: "null" },
  ])("takes no changes from another page in the same browser: %j", async (headers) => {
    const { main, isOn } = app();
    expect((await request(main).post("/api/thing").set("Host", "localhost:3098").set(headers)).status).toBe(403);
    expect((await flip(main, true).set("Host", "localhost:3098").set(headers)).status).toBe(403);
    expect(isOn()).toBe(false);
    expect((await request(main).get("/api/thing").set("Host", "localhost:3098").set(headers)).status).toBe(200);
  });

  it.each<Record<string, string>>([{ "Sec-Fetch-Site": "same-origin", Origin: "http://localhost:3098" }, { Origin: "http://localhost:3098" }, {}])(
    "takes changes from its own pages and the command line: %j",
    async (headers) => {
      expect((await request(app().main).post("/api/thing").set("Host", "localhost:3098").set(headers)).status).toBe(200);
    },
  );

  it("refuses everything on the shared listener until sharing is on", async () => {
    const { main, shared } = app();
    expect((await request(shared).get("/api/thing")).status).toBe(403);
    expect((await request(shared).get("/")).text).toContain("isn't shared");

    expect((await flip(main, true)).body).toMatchObject({ on: true });
    expect((await request(shared).get("/api/thing")).body).toEqual({ ok: true });
    expect((await request(shared).get("/api/sharing")).body).toEqual({ on: true, read_only: true, host_port: 4098 });

    await flip(main, false);
    expect((await request(shared).get("/api/thing")).status).toBe(403);
  });

  it("never allows writes on the shared listener, nor flipping the switch there", async () => {
    const { main, shared, isOn } = app();
    await flip(main, true);
    expect((await request(shared).post("/api/thing")).status).toBe(403);
    expect((await flip(shared, false)).status).toBe(403);
    expect(isOn()).toBe(true);
  });

  it("never serves the products' ops data on the shared listener", async () => {
    const { main, shared } = app();
    await flip(main, true);
    expect((await request(main).get("/api/ops/products")).status).toBe(200);
    for (const path of ["/api/ops/products", "/API/Ops/products", "/api/ops/", "/api/agent-jobs", "/api/Agent-Jobs/shop-1", "/api/landings", "/api/deployments", "/api/landed-branches/delete", "/api/review/landed"]) {
      expect((await request(shared).get(path)).status).toBe(403);
    }
  });

  it("only flips from a script, so another site's form can't turn it on", async () => {
    const { main, isOn } = app();
    const form = await request(main).put("/api/sharing").type("form").send("on=true");
    expect(form.status).toBe(400);
    expect(isOn()).toBe(false);
  });
});

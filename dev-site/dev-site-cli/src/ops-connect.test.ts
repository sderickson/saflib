import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { OpsSessionDeps } from "@saflib/ops-http/ops-session";
import { connectProducts } from "./ops-connect.ts";
import type { ProductEntry } from "./products.ts";

const START = Date.parse("2026-01-05T10:00:00Z");
const HOUR = 60 * 60 * 1000;
const product = (id: string): ProductEntry => ({
  id,
  name: id,
  repo: id,
  api: `https://api.${id}.example`,
  op_ref: `op://Private/${id}/credential`,
});

describe("connectProducts", () => {
  let dir: string;
  let now: number;
  let deps: OpsSessionDeps;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "ops-connect-"));
    now = START;
    fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes("broken")) return new Response("{}", { status: 401 });
      const body = JSON.parse(init.body as string) as { expires_in_seconds: number; scopes: string[] };
      return Response.json(
        {
          token: "safops_short",
          ops_token: { expires_at: new Date(now + body.expires_in_seconds * 1000).toISOString(), scopes: body.scopes },
        },
        { status: 201 },
      );
    });
    deps = {
      fetch: fetchMock as unknown as typeof fetch,
      readSecret: async () => "safops_long",
      sessionDir: path.join(dir, "ops"),
      now: () => now,
      out: () => {},
    };
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it("saves read-only sessions and the product list, without stored tokens or references", async () => {
    expect(await connectProducts(deps, [product("shop")])).toEqual([{ id: "shop", status: "connected" }]);
    const files = await Promise.all(
      (await readdir(deps.sessionDir)).map((f) => readFile(path.join(deps.sessionDir, f), "utf8")),
    );
    expect(files.join("\n")).not.toMatch(/safops_long|op:\/\//);
    expect(JSON.parse(await readFile(path.join(deps.sessionDir, "shop.json"), "utf8"))).toMatchObject({
      scopes: ["ops:read"],
      expires_at: new Date(START + 8 * HOUR).toISOString(),
    });
    expect(JSON.parse(await readFile(path.join(deps.sessionDir, "products.json"), "utf8"))).toEqual({
      products: [{ id: "shop", name: "shop", repo: "shop", api: "https://api.shop.example", admin: null }],
    });
  });

  it("keeps a session until its last hour, or its product's API moves", async () => {
    await connectProducts(deps, [product("shop")]);
    now = START + 6 * HOUR;
    expect(await connectProducts(deps, [product("shop")])).toEqual([{ id: "shop", status: "still-connected" }]);
    expect(await connectProducts(deps, [{ ...product("shop"), api: "https://new.example" }])).toEqual([
      { id: "shop", status: "connected" },
    ]);
    now += 7.5 * HOUR;
    expect(await connectProducts(deps, [{ ...product("shop"), api: "https://new.example" }])).toEqual([
      { id: "shop", status: "connected" },
    ]);
  });

  it("carries on past a product that can't be signed in to", async () => {
    const results = await connectProducts(deps, [product("broken"), product("shop")]);
    expect(results).toEqual([
      { id: "broken", status: "failed", message: expect.stringContaining("401") },
      { id: "shop", status: "connected" },
    ]);
  });
});

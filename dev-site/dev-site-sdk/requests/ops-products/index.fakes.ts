import { http, HttpResponse } from "msw";
import type { DevSiteResponseBody, OpsProduct } from "@saflib/dev-site-spec";

type Body = DevSiteResponseBody["listOpsProducts"][200];

/** A healthy product, with whatever a test wants different. */
export function fakeOpsProduct(over: Partial<OpsProduct> = {}): OpsProduct {
  return {
    id: "shop",
    name: "Shop",
    repo: "shop",
    api: "https://api.shop.example",
    admin: "https://admin.shop.example",
    state: "ok",
    message: null,
    checked_at: "2026-01-02T00:00:00.000Z",
    tone: "ok",
    attention: [],
    tiles: [{ key: "health", group: "system", label: "Health checks", value: "All pass", detail: "", tone: "ok" }],
    last_deploy: null,
    target: null,
    saflib: null,
    ...over,
  };
}

/** MSW handlers for the ops table: `products` as given, or a dev site without any when null. */
export function opsProductsHandlers(products: OpsProduct[] | null, origin = "http://test.localhost:3000") {
  const body: Body = { configured: products !== null, products: products ?? [] };
  return [http.get(`${origin}/api/ops/products`, () => HttpResponse.json(body))];
}

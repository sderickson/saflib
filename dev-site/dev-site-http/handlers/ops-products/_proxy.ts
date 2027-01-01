import type express from "express";
import { getDevSiteHttpContext } from "../../context.ts";
import { getFromProduct, readListedProducts } from "../../lib/ops/product-api.ts";

/** The parts of a product's ops API its detail pages read. */
const SECTIONS = new Set([
  "alerts",
  "backups",
  "dependencies",
  "deploys",
  "digest",
  "health",
  "issues",
  "logs",
  "metrics",
  "security-scans",
]);

const PREFIX = /^\/api\/ops\/products\/([a-z0-9-]+)(\/ops\/.*)$/i;

/**
 * Passes a GET for `/api/ops/products/<id>/ops/...` on to that product's ops
 * API with its saved session, so the browser never holds a token. Only the
 * sections above, only GET, and only JSON comes back. It isn't in the
 * OpenAPI spec, which can't describe a pass-through: the routes are
 * `@saflib/ops-spec`'s.
 */
export const productOpsProxy: express.RequestHandler = async (req, res) => {
  const refuse = (status: number, message: string) => {
    res.status(status).json({ message });
  };
  const { ops_dir } = getDevSiteHttpContext();
  const [, id, rest] = PREFIX.exec(req.originalUrl) ?? [];
  const product = (await readListedProducts(ops_dir))?.find((p) => p.id === id);
  if (!ops_dir || !product || !rest) return refuse(404, "No such product.");

  // As fetch will read it: `..`, plain or encoded, is resolved before the check.
  const url = new URL(rest, "http://product.invalid");
  const [, root, section] = url.pathname.split("/");
  if (url.host !== "product.invalid" || root !== "ops" || !SECTIONS.has(section ?? "")) {
    return refuse(404, "Not one of the ops routes the dev site reads.");
  }

  const { result, error } = await getFromProduct(ops_dir, product, url.pathname + url.search);
  if (error) return refuse(error.state === "signed-out" ? 403 : 504, error.message);
  // A 401 here would read as being signed out of the dev site, which has no sign-in.
  if (result.status === 401) return refuse(403, "The product refused the sign-in. Run saf-dev-site up again.");
  if (!result.headers.get("content-type")?.includes("json")) {
    return refuse(502, `The product answered HTTP ${result.status} without JSON.`);
  }
  const body = await result.text();
  res.status(result.status).set("Cache-Control", "no-store").type("application/json").send(body);
};

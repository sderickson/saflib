import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listOpsProducts";
import { getDevSiteHttpContext } from "../../context.ts";
import { readListedProducts } from "../../ops/product-api.ts";
import { productStatus, worstFirst } from "../../ops/product-status.ts";

export const listOpsProductsHandler = createHandler(async (_req, res) => {
  const { ops_dir, runner } = getDevSiteHttpContext();
  const listed = await readListedProducts(ops_dir);
  const [statuses, repos] = await Promise.all([
    ops_dir && listed ? Promise.all(listed.map((p) => productStatus(ops_dir, p))) : [],
    // Only the saflib column needs the runner.
    runner?.list().then(({ targets }) => targets, () => []) ?? [],
  ]);
  const products = statuses.map((product) => ({
    ...product,
    saflib: repos.find((repo) => repo.products.some(({ id }) => id === product.id))?.saflib ?? null,
  }));
  const response: ResponseBody["listOpsProducts"][200] = {
    configured: listed !== null,
    products: products.sort(worstFirst),
  };
  res.status(200).json(response);
});

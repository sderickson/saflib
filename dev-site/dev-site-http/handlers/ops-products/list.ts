import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listOpsProducts";
import { getDevSiteHttpContext } from "../../context.ts";
import { readListedProducts } from "../../ops/product-api.ts";
import { productStatus, worstFirst } from "../../ops/product-status.ts";

export const listOpsProductsHandler = createHandler(async (_req, res) => {
  const { ops_dir } = getDevSiteHttpContext();
  const listed = await readListedProducts(ops_dir);
  const products = ops_dir && listed ? await Promise.all(listed.map((p) => productStatus(ops_dir, p))) : [];
  const response: ResponseBody["listOpsProducts"][200] = {
    configured: listed !== null,
    products: products.sort(worstFirst),
  };
  res.status(200).json(response);
});

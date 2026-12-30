import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsProductsOperationJsonSpec } from "@saflib/dev-site-spec/operations/listOpsProducts";
import { listOpsProductsHandler } from "./list.ts";
// END WORKFLOW AREA
import { productOpsProxy } from "../../ops/product-proxy.ts";

/** Every product's ops status, for a dev site started with `saf-dev-site up`. */
export function createOpsProductsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/api/ops/products",
    ...createOperationScopedMiddleware(listOpsProductsOperationJsonSpec),
    listOpsProductsHandler,
  );
  // END WORKFLOW AREA

  router.get("/api/ops/products/:id/ops/*rest", productOpsProxy);

  return router;
}

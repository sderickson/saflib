import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";
import { operationJsonSpec as getBranchReviewSpec } from "@saflib/dev-site-spec/operations/getBranchReview";
import { operationJsonSpec as getBranchReviewPackageSpec } from "@saflib/dev-site-spec/operations/getBranchReviewPackage";
import { getBranchReviewHandler } from "./get.ts";
import { getBranchReviewPackageHandler } from "./package.ts";

export function createReviewRouter(): IRouter {
  const router = express.Router();
  router.get("/api/review/package", ...createOperationScopedMiddleware(getBranchReviewPackageSpec), getBranchReviewPackageHandler);
  router.get("/api/review", ...createOperationScopedMiddleware(getBranchReviewSpec), getBranchReviewHandler);
  return router;
}

import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";
import { operationJsonSpec as getBranchReviewSpec } from "@saflib/dev-site-spec/operations/getBranchReview";
import { operationJsonSpec as getBranchReviewPackageSpec } from "@saflib/dev-site-spec/operations/getBranchReviewPackage";
import { getBranchReviewHandler } from "./get.ts";
import { getBranchReviewPackageHandler } from "./package.ts";
import { operationJsonSpec as getReviewNarrativeSpec } from "@saflib/dev-site-spec/operations/getReviewNarrative";
import { operationJsonSpec as putReviewNarrativeSpec } from "@saflib/dev-site-spec/operations/putReviewNarrative";
import { operationJsonSpec as getReviewBundleItemsSpec } from "@saflib/dev-site-spec/operations/getReviewBundleItems";
import { getReviewNarrativeHandler, putReviewNarrativeHandler } from "./narrative.ts";
import { getReviewBundleItemsHandler } from "./bundle.ts";
import { operationJsonSpec as getReviewExportSpec } from "@saflib/dev-site-spec/operations/getReviewExport";
import { getReviewExportHandler } from "./export.ts";

export function createReviewRouter(): IRouter {
  const router = express.Router();
  router.get("/api/review/package", ...createOperationScopedMiddleware(getBranchReviewPackageSpec), getBranchReviewPackageHandler);
  router.get("/api/review/narrative", ...createOperationScopedMiddleware(getReviewNarrativeSpec), getReviewNarrativeHandler);
  router.put("/api/review/narrative", ...createOperationScopedMiddleware(putReviewNarrativeSpec), putReviewNarrativeHandler);
  router.get("/api/review/export", ...createOperationScopedMiddleware(getReviewExportSpec), getReviewExportHandler);
  router.get("/api/review/bundle", ...createOperationScopedMiddleware(getReviewBundleItemsSpec), getReviewBundleItemsHandler);
  router.get("/api/review", ...createOperationScopedMiddleware(getBranchReviewSpec), getBranchReviewHandler);
  return router;
}

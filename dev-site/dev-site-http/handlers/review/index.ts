import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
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
import { operationJsonSpec as putReviewAnswerSpec } from "@saflib/dev-site-spec/operations/putReviewAnswer";
import { putReviewAnswerHandler } from "./answer.ts";
import { operationJsonSpec as createReviewCommentSpec } from "@saflib/dev-site-spec/operations/createReviewComment";
import { createReviewCommentHandler } from "./create-comment.ts";
import { operationJsonSpec as deleteReviewCommentSpec } from "@saflib/dev-site-spec/operations/deleteReviewComment";
import { deleteReviewCommentHandler } from "./delete-comment.ts";
import { operationJsonSpec as putReviewApprovalSpec } from "@saflib/dev-site-spec/operations/putReviewApproval";
import { putReviewApprovalHandler } from "./approval.ts";
import { operationJsonSpec as listLandedReviewsSpec } from "@saflib/dev-site-spec/operations/listLandedReviews";
import { listLandedReviewsHandler } from "./list-landed.ts";
// END WORKFLOW AREA

export function createReviewRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get("/api/review/package", ...createOperationScopedMiddleware(getBranchReviewPackageSpec), getBranchReviewPackageHandler);
  router.get("/api/review/narrative", ...createOperationScopedMiddleware(getReviewNarrativeSpec), getReviewNarrativeHandler);
  router.put("/api/review/narrative", ...createOperationScopedMiddleware(putReviewNarrativeSpec), putReviewNarrativeHandler);
  router.get("/api/review/export", ...createOperationScopedMiddleware(getReviewExportSpec), getReviewExportHandler);
  router.get("/api/review/bundle", ...createOperationScopedMiddleware(getReviewBundleItemsSpec), getReviewBundleItemsHandler);
  router.get("/api/review", ...createOperationScopedMiddleware(getBranchReviewSpec), getBranchReviewHandler);
  router.put("/api/review/answers", ...createOperationScopedMiddleware(putReviewAnswerSpec), putReviewAnswerHandler);
  router.post("/api/review/comments", ...createOperationScopedMiddleware(createReviewCommentSpec), createReviewCommentHandler);
  router.delete("/api/review/comments/:id", ...createOperationScopedMiddleware(deleteReviewCommentSpec), deleteReviewCommentHandler);
  router.put("/api/review/approval", ...createOperationScopedMiddleware(putReviewApprovalSpec), putReviewApprovalHandler);
  router.get("/api/review/landed", ...createOperationScopedMiddleware(listLandedReviewsSpec), listLandedReviewsHandler);
  // END WORKFLOW AREA

  return router;
}

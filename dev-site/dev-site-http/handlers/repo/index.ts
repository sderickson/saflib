import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listRepoFilesOperationJsonSpec } from "@saflib/dev-site-spec/operations/listRepoFiles";
import { operationJsonSpec as getRepoFileOperationJsonSpec } from "@saflib/dev-site-spec/operations/getRepoFile";
import { operationJsonSpec as getRepoDiffOperationJsonSpec } from "@saflib/dev-site-spec/operations/getRepoDiff";
import { listRepoFilesHandler } from "./files.ts";
import { getRepoFileHandler } from "./file.ts";
import { getRepoDiffHandler } from "./diff.ts";
// END WORKFLOW AREA

export function createRepoRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/api/repo/files",
    ...createOperationScopedMiddleware(listRepoFilesOperationJsonSpec),
    listRepoFilesHandler,
  );
  router.get(
    "/api/repo/file",
    ...createOperationScopedMiddleware(getRepoFileOperationJsonSpec),
    getRepoFileHandler,
  );
  router.get(
    "/api/repo/diff",
    ...createOperationScopedMiddleware(getRepoDiffOperationJsonSpec),
    getRepoDiffHandler,
  );
  // END WORKFLOW AREA

  return router;
}

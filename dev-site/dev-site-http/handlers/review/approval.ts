import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/putReviewApproval";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestTarget } from "./_target.ts";
import { approveBranch, StaleApprovalError } from "../../review/narrative.ts";

/** Approve the branch to land at the head the reviewer saw, or withdraw the approval. */
export const putReviewApprovalHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewApproval"];
  const { result, error } = await approveBranch(dbKey, requestTarget(body.repo), body.base || mainRef, body.head || "HEAD", {
    approved: body.approved,
    headSha: body.head_sha,
  });
  if (error) {
    switch (true) {
      case error instanceof StaleApprovalError:
        throw createError(409, error.message, { code: "STALE_APPROVAL" });
      case error instanceof GitCommandError:
        throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["putReviewApproval"][200] = { approval: result };
  res.status(200).json(response);
});

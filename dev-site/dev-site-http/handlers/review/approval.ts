import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/putReviewApproval";
import { putReviewApproval } from "@saflib/dev-site-db/queries/review-approval/put";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { storedNarrative } from "../../lib/review/narrative.ts";
import { requestTarget } from "../../lib/review/request-target.ts";

/**
 * Approve the branch to land at the head the reviewer saw, or withdraw the
 * approval. Refused when the branch has moved on, so an approval covers only
 * what was reviewed.
 */
export const putReviewApprovalHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewApproval"];
  const { result: stored, error } = await storedNarrative(dbKey, requestTarget(body.repo), body.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  if (body.approved && stored.head_sha !== body.head_sha) {
    const message = `${stored.branch} is now at ${stored.head_sha.slice(0, 8)}, not ${body.head_sha.slice(0, 8)}: reload and review what's new`;
    throw createError(409, message, { code: "STALE_APPROVAL" });
  }
  const { result: saved } = await putReviewApproval(dbKey, { branch: stored.key, head: body.approved ? body.head_sha : null });
  const response: ResponseBody["putReviewApproval"][200] = {
    approval: saved ? { head: saved.head, approved_at: saved.approved_at.toISOString() } : null,
  };
  res.status(200).json(response);
});

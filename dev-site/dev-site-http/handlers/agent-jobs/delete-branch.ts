import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/deleteLandedBranch";
import { askRunner } from "../../lib/runner.ts";

/** Clean up a branch that has landed, in the developer's checkout. */
export const deleteLandedBranchHandler = createHandler(async (req, res) => {
  const branch = req.body as RequestBody["deleteLandedBranch"];
  await askRunner((runner) => runner.deleteBranch(branch));
  const response: ResponseBody["deleteLandedBranch"][200] = {};
  res.status(200).json(response);
});

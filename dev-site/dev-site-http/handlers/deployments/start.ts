import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/startDeployment";
import createError from "http-errors";
import { askRunner } from "../../lib/runner.ts";
import { toDeployment } from "./_deployment.ts";

/** Compare a branch, or the main one, with production. Confirming that deploys it. */
export const startDeploymentHandler = createHandler(async (req, res) => {
  const { repo, branch, commit } = req.body as RequestBody["startDeployment"];
  if (branch && !commit) throw createError(400, "Say which commit of the branch was reviewed.", { code: "NO_COMMIT" });
  const { deployment } = await askRunner((runner) => runner.deploy({ target: repo.slice(1), ...(branch && commit ? { branch, commit } : { branch: null }) }));
  const response: ResponseBody["startDeployment"][200] = { deployment: toDeployment(deployment) };
  res.status(200).json(response);
});

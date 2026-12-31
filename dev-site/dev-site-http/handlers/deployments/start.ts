import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/startDeployment";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toDeployment } from "./_deployment.ts";

/** Compare a branch, or the main one, with production. Confirming that deploys it. */
export const startDeploymentHandler = createHandler(async (req, res) => {
  const { repo, branch } = req.body as RequestBody["startDeployment"];
  const { deployment } = await askRunner((runner) => runner.deploy({ target: repo.slice(1), branch: branch ?? null }));
  const response: ResponseBody["startDeployment"][200] = { deployment: toDeployment(deployment) };
  res.status(200).json(response);
});

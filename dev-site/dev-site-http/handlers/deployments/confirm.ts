import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/confirmDeployment";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toDeployment } from "./_deployment.ts";

/** Deploy what was checked. */
export const confirmDeploymentHandler = createHandler(async (req, res) => {
  const { repo, commit } = req.body as RequestBody["confirmDeployment"];
  const { deployment } = await askRunner((runner) => runner.confirmDeployment({ target: repo.slice(1), commit }));
  const response: ResponseBody["confirmDeployment"][200] = { deployment: toDeployment(deployment) };
  res.status(200).json(response);
});

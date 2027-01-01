import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/cancelDeployment";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toDeployment } from "./_deployment.ts";

/** Call off a deploy that hasn't been confirmed. */
export const cancelDeploymentHandler = createHandler(async (req, res) => {
  const { repo } = req.body as RequestBody["cancelDeployment"];
  const { deployment } = await askRunner((runner) => runner.cancelDeployment({ target: repo.slice(1) }));
  const response: ResponseBody["cancelDeployment"][200] = { deployment: toDeployment(deployment) };
  res.status(200).json(response);
});

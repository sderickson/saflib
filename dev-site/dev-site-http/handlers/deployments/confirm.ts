import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/confirmDeployment";
import { askRunner } from "../../lib/runner.ts";
import { toDeployment } from "./_deployment.ts";

/** Let a deploy go ahead with what it waits with. */
export const confirmDeploymentHandler = createHandler(async (req, res) => {
  const { repo, action, commit } = req.body as RequestBody["confirmDeployment"];
  const { deployment } = await askRunner((runner) => runner.confirmDeployment({ target: repo.slice(1), action, commit }));
  const response: ResponseBody["confirmDeployment"][200] = { deployment: toDeployment(deployment) };
  res.status(200).json(response);
});

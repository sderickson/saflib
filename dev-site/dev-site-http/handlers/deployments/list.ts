import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listDeployments";
import createError from "http-errors";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toDeployment } from "./_deployment.ts";

/** Each repository's latest deploy from here, or why there can't be any. */
export const listDeploymentsHandler = createHandler(async (_req, res) => {
  const response: ResponseBody["listDeployments"][200] = await askRunner((runner) => runner.deployments()).then(
    ({ deployments }) => ({ problem: null, deployments: deployments.map(toDeployment) }),
    (error: unknown) => {
      if (createError.isHttpError(error) && error.status === 503) return { problem: error.message, deployments: [] };
      throw error;
    },
  );
  res.status(200).json(response);
});

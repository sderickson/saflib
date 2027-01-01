import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listAgentJobs";
import { RunnerRequestError, type RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import createError from "http-errors";
import { jobStages, reviewedBranches } from "../../lib/agent-jobs/job-stages.ts";
import { getDevSiteHttpContext } from "../../context.ts";
import { askRunner } from "../../lib/runner.ts";

/** None from a runner that's older than the site, as one with an agent at work is left running. */
const knownDeployments = (runner: RunnerClient) =>
  runner.deployments().catch((error: unknown) => {
    if (error instanceof RunnerRequestError && error.status === 404) return { deployments: [] };
    throw error;
  });

/** Every agent job and what's next for it, or why there can't be any. */
export const listAgentJobsHandler = createHandler(async (_req, res) => {
  const response: ResponseBody["listAgentJobs"][200] = await askRunner(async (runner) => {
    const [{ targets, jobs, deleted }, { landings }, { deployments }] = await Promise.all([runner.list(), runner.landings(), knownDeployments(runner)]);
    const context = getDevSiteHttpContext();
    const [stages, branches] = await Promise.all([jobStages(context, { targets, jobs, landings, deployments }), reviewedBranches(context, { targets, jobs, landings, deployments })]);
    return {
      problem: null,
      targets: targets.map(({ id, name, products, stacks }) => ({ id, name, products, stacks })),
      jobs: jobs.map((job) => ({ ...job, stage: stages.get(job.id)! })),
      branches,
      deleted: deleted.map(({ id, title, deleted_at }) => ({ id, title, deleted_at: deleted_at! })),
    };
  }).catch((error: unknown) => {
    if (createError.isHttpError(error) && error.status === 503) return { problem: error.message, targets: [], jobs: [], branches: [], deleted: [] };
    throw error;
  });
  res.status(200).json(response);
});

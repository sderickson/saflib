import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listAgentJobs";
import createError from "http-errors";
import { jobStages, reviewedBranches } from "../../agent-jobs/job-stages.ts";
import { getDevSiteHttpContext } from "../../context.ts";
import { askRunner } from "./_runner.ts";

/** Every agent job and what's next for it, or why there can't be any. */
export const listAgentJobsHandler = createHandler(async (_req, res) => {
  const response: ResponseBody["listAgentJobs"][200] = await askRunner(async (runner) => {
    const [{ targets, jobs, deleted }, { landings }] = await Promise.all([runner.list(), runner.landings()]);
    const context = getDevSiteHttpContext();
    const [stages, branches] = await Promise.all([jobStages(context, { targets, jobs, landings }), reviewedBranches(context, { targets, jobs, landings })]);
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

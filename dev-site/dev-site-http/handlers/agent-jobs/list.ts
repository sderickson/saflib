import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listAgentJobs";
import createError from "http-errors";
import { askRunner } from "./_runner.ts";

/** Every agent job, or why there can't be any. */
export const listAgentJobsHandler = createHandler(async (_req, res) => {
  const response: ResponseBody["listAgentJobs"][200] = await askRunner((runner) => runner.list()).then(
    ({ targets, jobs }) => ({ problem: null, targets, jobs }),
    (error: unknown) => {
      if (createError.isHttpError(error) && error.status === 503) return { problem: error.message, targets: [], jobs: [] };
      throw error;
    },
  );
  res.status(200).json(response);
});

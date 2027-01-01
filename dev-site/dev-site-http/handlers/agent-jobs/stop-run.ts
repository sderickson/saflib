import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/stopAgentJobRun";
import { askRunner } from "../../lib/runner.ts";

/** Stop an agent job's product. */
export const stopAgentJobRunHandler = createHandler(async (req, res) => {
  const response: ResponseBody["stopAgentJobRun"][200] = await askRunner((runner) => runner.stopRun(req.params.id as string));
  res.status(200).json(response);
});

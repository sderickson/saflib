import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/getAgentJob";
import { askRunner } from "../../lib/runner.ts";

/** One agent job, and what's new in its conversation. */
export const getAgentJobHandler = createHandler(async (req, res) => {
  const after = Number(req.query.after) || 0;
  const response: ResponseBody["getAgentJob"][200] = await askRunner((runner) => runner.get(req.params.id as string, after));
  res.status(200).json(response);
});

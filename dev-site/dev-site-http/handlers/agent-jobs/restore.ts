import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/restoreAgentJob";
import { askRunner } from "../../lib/runner.ts";

/** Bring back an agent job deleted in the last day. */
export const restoreAgentJobHandler = createHandler(async (req, res) => {
  const response: ResponseBody["restoreAgentJob"][200] = await askRunner((runner) => runner.restore(req.params.id as string));
  res.status(200).json(response);
});

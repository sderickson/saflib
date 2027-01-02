import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/stopAgentJob";
import { askRunner } from "../../lib/runner.ts";

/** Stop an agent job's containers, and the turn it's in. */
export const stopAgentJobHandler = createHandler(async (req, res) => {
  const response: ResponseBody["stopAgentJob"][200] = await askRunner((runner) => runner.stop(req.params.id as string));
  res.status(200).json(response);
});

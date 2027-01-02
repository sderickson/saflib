import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/runAgentJob";
import { askRunner } from "../../lib/runner.ts";

/** Run the product from an agent job's clone. */
export const runAgentJobHandler = createHandler(async (req, res) => {
  const { stack } = req.body as RequestBody["runAgentJob"];
  const response: ResponseBody["runAgentJob"][200] = await askRunner((runner) => runner.run(req.params.id as string, stack));
  res.status(200).json(response);
});

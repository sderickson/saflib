import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/createAgentJob";
import { askRunner } from "../../lib/runner.ts";

/** Start an agent job. */
export const createAgentJobHandler = createHandler(async (req, res) => {
  const body = req.body as RequestBody["createAgentJob"];
  const response: ResponseBody["createAgentJob"][200] = await askRunner((runner) => runner.create(body));
  res.status(200).json(response);
});

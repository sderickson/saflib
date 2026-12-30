import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/updateAgentJobSaflib";
import { askRunner } from "./_runner.ts";

/** Give an agent job the latest saflib, and have it update its branch. */
export const updateAgentJobSaflibHandler = createHandler(async (req, res) => {
  const response: ResponseBody["updateAgentJobSaflib"][200] = await askRunner((runner) => runner.updateSaflib(req.params.id as string));
  res.status(200).json(response);
});

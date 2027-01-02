import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/sendAgentJobMessage";
import { askRunner } from "../../lib/runner.ts";

/** Send an agent job its next message. */
export const sendAgentJobMessageHandler = createHandler(async (req, res) => {
  const { message } = req.body as RequestBody["sendAgentJobMessage"];
  const response: ResponseBody["sendAgentJobMessage"][200] = await askRunner((runner) => runner.send(req.params.id as string, message));
  res.status(200).json(response);
});

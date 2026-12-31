import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/cancelLanding";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toLanding } from "./_landing.ts";

/** Stop landing a branch, unless it's already being merged. */
export const cancelLandingHandler = createHandler(async (req, res) => {
  const { repo, branch } = req.body as RequestBody["cancelLanding"];
  const { landing } = await askRunner((runner) => runner.cancelLanding({ target: repo?.slice(1) ?? "saflib", branch }));
  const response: ResponseBody["cancelLanding"][200] = { landing: toLanding(landing) };
  res.status(200).json(response);
});

import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/startLanding";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toLanding } from "./_landing.ts";

/** Start landing an approved branch. */
export const startLandingHandler = createHandler(async (req, res) => {
  const { repo, branch } = req.body as RequestBody["startLanding"];
  const { landing } = await askRunner((runner) => runner.land({ target: repo?.slice(1) ?? "saflib", branch }));
  const response: ResponseBody["startLanding"][200] = { landing: toLanding(landing) };
  res.status(200).json(response);
});

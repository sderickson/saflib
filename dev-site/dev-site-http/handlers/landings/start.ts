import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/startLanding";
import { askRunner } from "../../lib/runner.ts";
import { toLanding } from "./_landing.ts";

/** Start landing a branch as it was reviewed. */
export const startLandingHandler = createHandler(async (req, res) => {
  const { repo, branch, commit } = req.body as RequestBody["startLanding"];
  const { landing } = await askRunner((runner) => runner.land({ target: repo?.slice(1) ?? "saflib", branch, commit }));
  const response: ResponseBody["startLanding"][200] = { landing: toLanding(landing) };
  res.status(200).json(response);
});

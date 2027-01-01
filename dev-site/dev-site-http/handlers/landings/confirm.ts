import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/dev-site-spec/operations/confirmLanding";
import { askRunner } from "../../lib/runner.ts";
import { toLanding } from "./_landing.ts";

/** Let a landing do the step it waits with. */
export const confirmLandingHandler = createHandler(async (req, res) => {
  const { repo, ...step } = req.body as RequestBody["confirmLanding"];
  const { landing } = await askRunner((runner) => runner.confirmLanding({ target: repo?.slice(1) ?? "saflib", ...step }));
  const response: ResponseBody["confirmLanding"][200] = { landing: toLanding(landing) };
  res.status(200).json(response);
});

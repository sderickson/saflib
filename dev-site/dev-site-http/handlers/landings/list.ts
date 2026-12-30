import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listLandings";
import createError from "http-errors";
import { askRunner } from "../agent-jobs/_runner.ts";
import { toLanding } from "./_landing.ts";

/** The branches being landed, or why none can be. */
export const listLandingsHandler = createHandler(async (_req, res) => {
  const response: ResponseBody["listLandings"][200] = await askRunner((runner) => runner.landings()).then(
    ({ landings }) => ({ problem: null, landings: landings.map(toLanding) }),
    (error: unknown) => {
      if (createError.isHttpError(error) && error.status === 503) return { problem: error.message, landings: [] };
      throw error;
    },
  );
  res.status(200).json(response);
});

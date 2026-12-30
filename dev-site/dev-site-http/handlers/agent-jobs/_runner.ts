import createError from "http-errors";
import { RunnerRequestError, type RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { getDevSiteHttpContext } from "../../context.ts";

/** Asks the job runner, passing on its answer when it turns a request down. */
export async function askRunner<T>(ask: (runner: RunnerClient) => Promise<T>): Promise<T> {
  const { runner } = getDevSiteHttpContext();
  if (!runner) throw createError(503, "This dev site has no job runner. Start it with `saf-dev-site up`.");
  try {
    return await ask(runner);
  } catch (error) {
    if (error instanceof RunnerRequestError) throw createError(error.status, error.message);
    throw error;
  }
}

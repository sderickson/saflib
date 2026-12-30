import type { Landing } from "@saflib/dev-site-spec";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";

type RunnerLanding = Awaited<ReturnType<RunnerClient["land"]>>["landing"];

/** The runner's landing, naming its repository as reviews do. */
export const toLanding = ({ target, ...landing }: RunnerLanding): Landing => ({
  repo: target === "saflib" ? null : `@${target}`,
  ...landing,
});

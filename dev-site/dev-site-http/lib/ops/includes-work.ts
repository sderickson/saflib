import { hasWork, type Git } from "@saflib/dev-site-runner/lib/landed-as";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";

/** A repository's latest deploy from the dev site, as the job runner has it. */
export type Deployment = Awaited<ReturnType<RunnerClient["deployments"]>>["deployments"][number];

/** Whether a product that says it runs one commit has another's work. */
export async function includesWork(git: Git, deployed: string, commit: string, deployment: Pick<Deployment, "commit" | "same"> | null): Promise<boolean> {
  if (await hasWork(git, deployed, commit)) return true;
  // Nothing in it had to be deployed for this product, so it still says it runs what it did.
  return deployment?.commit != null && deployment.same.some((same) => same.replace(/-dirty$/, "") === deployed) && (await hasWork(git, deployment.commit, commit));
}

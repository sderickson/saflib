import { hasWork, type Git } from "@saflib/dev-site-runner/lib/landed-as";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";

type Deployment = Awaited<ReturnType<RunnerClient["deployments"]>>["deployments"][number];

/** Whether a product that says it runs one commit has another's work. */
export async function includesWork(git: Git, deployed: string, commit: string, deployment: Pick<Deployment, "commit" | "same"> | null): Promise<boolean> {
  if (await hasWork(git, deployed, commit)) return true;
  // Nothing in it had to be deployed for this product, so it still says it runs what it did.
  return deployment?.commit != null && deployment.same.includes(deployed) && (await hasWork(git, deployment.commit, commit));
}

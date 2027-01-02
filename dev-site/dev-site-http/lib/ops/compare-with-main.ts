import type { OpsProduct } from "@saflib/dev-site-spec";
import { landedAs, type Git } from "@saflib/dev-site-runner/lib/landed-as";
import { includesWork, type Deployment } from "./includes-work.ts";

type Deploy = NonNullable<OpsProduct["last_deploy"]>;

/** What a product runs beside its repository's main branch; null when that can't be told. `deployment`: the repository's latest from the dev site. */
export async function compareWithMain(git: Git, { commit: deployed, at }: Pick<Deploy, "commit" | "at">, deployment: Pick<Deployment, "commit" | "same" | "compared_at"> | null): Promise<Deploy["compared"]> {
  if (!deployed) return null;
  const commit = deployed.replace(/-dirty$/, "");
  const main = (await git(["rev-parse", "--verify", "--quiet", "refs/remotes/origin/main"])) ?? (await git(["rev-parse", "--verify", "--quiet", "refs/remotes/origin/master"]));
  if (!main || (await git(["cat-file", "-e", `${commit}^{commit}`])) === null) return null;
  if (!(await landedAs(git, commit))) return "unlanded";
  // Comparing it since can have found nothing in production that main doesn't have.
  const cleared = deployment?.compared_at && deployment.same.includes(deployed) && Date.parse(at) <= Date.parse(deployment.compared_at);
  if (commit !== deployed && !cleared) return "uncommitted";
  return (await includesWork(git, commit, main, deployment)) ? "current" : "behind";
}

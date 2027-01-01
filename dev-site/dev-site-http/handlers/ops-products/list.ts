import { createHandler } from "@saflib/express";
import type { OpsProduct } from "@saflib/dev-site-spec";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listOpsProducts";
import { landedAs } from "@saflib/dev-site-runner/lib/landed-as";
import { includesWork } from "../../lib/ops/includes-work.ts";
import { repoGit } from "../../lib/repo-git.ts";
import { getDevSiteHttpContext, type DevSiteHttpContext } from "../../context.ts";
import { readListedProducts } from "../../lib/ops/product-api.ts";
import { productStatus, worstFirst } from "../../lib/ops/product-status.ts";

export const listOpsProductsHandler = createHandler(async (_req, res) => {
  const context = getDevSiteHttpContext();
  const { ops_dir, runner } = context;
  const listed = await readListedProducts(ops_dir);
  const [statuses, repos, deployments] = await Promise.all([
    ops_dir && listed ? Promise.all(listed.map((p) => productStatus(ops_dir, p))) : [],
    // Only the last two columns need the runner.
    runner?.list().then(({ targets }) => targets, () => []) ?? [],
    runner?.deployments().then((all) => all.deployments, () => []) ?? [],
  ]);
  const products = await Promise.all(
    statuses.map(async (product) => {
      const repo = repos.find((listed) => listed.products.some(({ id }) => id === product.id));
      const deploy = product.last_deploy;
      return { ...product, last_deploy: deploy && { ...deploy, compared: repo ? await compare(context, `@${repo.id}`, deploy.commit, deployments.find(({ target }) => target === repo.id) ?? null) : null }, target: repo?.id ?? null, saflib: repo?.saflib ?? null };
    }),
  );
  const response: ResponseBody["listOpsProducts"][200] = {
    configured: listed !== null,
    products: products.sort(worstFirst),
  };
  res.status(200).json(response);
});

type Compared = NonNullable<OpsProduct["last_deploy"]>["compared"];

/** What a product runs beside its repository's main branch; null when that can't be told. */
async function compare(context: DevSiteHttpContext, repo: string, deployed: string | null, deployment: Parameters<typeof includesWork>[3]): Promise<Compared> {
  const git = deployed ? repoGit(context, repo) : null;
  if (!git || !deployed) return null;
  const commit = deployed.replace(/-dirty$/, "");
  const main = (await git(["rev-parse", "--verify", "--quiet", "refs/remotes/origin/main"])) ?? (await git(["rev-parse", "--verify", "--quiet", "refs/remotes/origin/master"]));
  if (!main || (await git(["cat-file", "-e", `${commit}^{commit}`])) === null) return null;
  if (!(await landedAs(git, commit))) return "unlanded";
  if (commit !== deployed) return "uncommitted";
  return (await includesWork(git, commit, main, deployment)) ? "current" : "behind";
}

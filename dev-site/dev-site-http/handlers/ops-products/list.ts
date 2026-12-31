import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listOpsProducts";
import { landedAs } from "@saflib/dev-site-runner/lib/landed-as";
import { repoGit } from "../../agent-jobs/job-stages.ts";
import { getDevSiteHttpContext, type DevSiteHttpContext } from "../../context.ts";
import { readListedProducts } from "../../ops/product-api.ts";
import { productStatus, worstFirst } from "../../ops/product-status.ts";

export const listOpsProductsHandler = createHandler(async (_req, res) => {
  const context = getDevSiteHttpContext();
  const { ops_dir, runner } = context;
  const listed = await readListedProducts(ops_dir);
  const [statuses, repos] = await Promise.all([
    ops_dir && listed ? Promise.all(listed.map((p) => productStatus(ops_dir, p))) : [],
    // Only the saflib column needs the runner.
    runner?.list().then(({ targets }) => targets, () => []) ?? [],
  ]);
  const products = await Promise.all(
    statuses.map(async (product) => {
      const repo = repos.find((listed) => listed.products.some(({ id }) => id === product.id));
      const deploy = product.last_deploy;
      return { ...product, last_deploy: deploy && { ...deploy, landed: repo ? await hasLanded(context, `@${repo.id}`, deploy.commit) : null }, saflib: repo?.saflib ?? null };
    }),
  );
  const response: ResponseBody["listOpsProducts"][200] = {
    configured: listed !== null,
    products: products.sort(worstFirst),
  };
  res.status(200).json(response);
});

/** Whether a commit is on the main branch, or its files are; null when that can't be told. */
async function hasLanded(context: DevSiteHttpContext, repo: string, commit: string | null): Promise<boolean | null> {
  const git = commit ? repoGit(context, repo) : null;
  const known = await git?.(["rev-parse", "--verify", "--quiet", `${commit!.replace(/-dirty$/, "")}^{commit}`]);
  return git && known ? (await landedAs(git, known)) !== null : null;
}

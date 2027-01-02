import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/dev-site-spec/operations/listOpsProducts";
import { compareWithMain } from "../../lib/ops/compare-with-main.ts";
import { repoGit } from "../../lib/repo-git.ts";
import { getDevSiteHttpContext } from "../../context.ts";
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
      const git = repo && deploy ? repoGit(context, `@${repo.id}`) : null;
      const compared = git && deploy ? await compareWithMain(git, deploy, deployments.find(({ target }) => target === repo!.id) ?? null) : null;
      return { ...product, last_deploy: deploy && { ...deploy, compared }, target: repo?.id ?? null, saflib: repo?.saflib ?? null };
    }),
  );
  const response: ResponseBody["listOpsProducts"][200] = {
    configured: listed !== null,
    products: products.sort(worstFirst),
  };
  res.status(200).json(response);
});

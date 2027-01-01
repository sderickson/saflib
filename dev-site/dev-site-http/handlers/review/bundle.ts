import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/getReviewBundleItems";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestBase, requestTarget } from "../../lib/review/request-target.ts";
import { readNarrative } from "../../lib/review/narrative.ts";
import { bundleFiles } from "../../lib/review/bundle-files.ts";
import { bundleRoutes } from "../../lib/review/bundle-routes.ts";
import { bundleItems } from "../../lib/review/bundle-items.ts";

export const getReviewBundleItemsHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewBundleItems"]>;
  const target = requestTarget(query.repo);
  const { result, error } = await readNarrative(dbKey, target, await requestBase(target, query.base, query.head), query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const commits =
    query.bundle === "unassigned"
      ? result.unassigned
      : result.narrative?.bundles.find((b) => b.slug === query.bundle)?.commits;
  if (!commits) throw createError(404, "No such bundle", { code: "BUNDLE_NOT_FOUND" });
  const items = bundleItems(result.review.packages.values(), commits);
  const files = bundleFiles(target.repo_root, commits, result.review.review.base.hash, result.review.review.head.hash, result.review.review.packages);
  const routes = await bundleRoutes(dbKey, target, result.review.review.head.hash, files);
  if (routes.error) throw createError(400, routes.error.message, { code: "GIT_COMMAND_FAILED" });
  const response: ResponseBody["getReviewBundleItems"][200] = { items, files, routes: routes.result };
  res.status(200).json(response);
});

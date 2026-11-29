import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/getReviewBundleItems";
import { GitCommandError } from "@saflib/git";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { readNarrative } from "../../review/narrative.ts";

export const getReviewBundleItemsHandler = createHandler(async (req, res) => {
  const { dbKey, repo_root, product_root, mainRef } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewBundleItems"]>;
  const { result, error } = await readNarrative(dbKey, { repo_root, product_root }, query.base || mainRef, query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const commits =
    query.bundle === "unassigned"
      ? result.unassigned
      : result.narrative?.bundles.find((b) => b.slug === query.bundle)?.commits;
  if (!commits) throw createError(404, "No such bundle", { code: "BUNDLE_NOT_FOUND" });
  const wanted = new Set(commits);
  const items = [...result.review.packages.values()]
    .flatMap((p) => p.items)
    .filter((i) => i.commits?.some((h) => wanted.has(h)));
  const response: ResponseBody["getReviewBundleItems"][200] = { items };
  res.status(200).json(response);
});

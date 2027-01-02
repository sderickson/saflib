import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/getReviewExport";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestBase, requestTarget } from "../../lib/review/request-target.ts";
import { readNarrative } from "../../lib/review/narrative.ts";
import { renderReviewExport } from "../../lib/review/review-export.ts";

export const getReviewExportHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewExport"]>;
  const target = requestTarget(query.repo);
  const { result, error } = await readNarrative(dbKey, target, await requestBase(target, query.base, query.head), query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const n = result.narrative;
  if (!n) throw createError(404, "No narrative for this branch yet", { code: "NO_NARRATIVE" });
  const markdown = renderReviewExport({
    title: n.title,
    overview: n.overview,
    bundles: n.bundles,
    commits: result.review.review.commits,
    unassigned: result.unassigned,
  });
  const response: ResponseBody["getReviewExport"][200] = { markdown };
  res.status(200).json(response);
});

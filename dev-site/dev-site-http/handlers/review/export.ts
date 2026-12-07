import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody } from "@saflib/dev-site-spec/operations/getReviewExport";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestTarget } from "./_target.ts";
import { readNarrative } from "../../review/narrative.ts";
import { renderReviewExport } from "../../review/review-export.ts";

export const getReviewExportHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewExport"]>;
  const { result, error } = await readNarrative(dbKey, requestTarget(query.repo), query.base || mainRef, query.head || "HEAD");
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

import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody as GetBody } from "@saflib/dev-site-spec/operations/getReviewNarrative";
import type { RequestBody, ResponseBody as PutBody } from "@saflib/dev-site-spec/operations/putReviewNarrative";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { requestTarget } from "./_target.ts";
import { submodulePaths } from "../../review/review-target.ts";
import { NarrativeProblemsError, readNarrative, writeNarrative } from "../../review/narrative.ts";

export const getReviewNarrativeHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewNarrative"]>;
  const { result, error } = await readNarrative(dbKey, requestTarget(query.repo), query.base || mainRef, query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const submodules = query.repo ? [] : submodulePaths(getDevSiteHttpContext().repo_root);
  const response: GetBody["getReviewNarrative"][200] = { narrative: result.narrative, unassigned: result.unassigned, submodules };
  res.status(200).json(response);
});

export const putReviewNarrativeHandler = createHandler(async (req, res) => {
  const { dbKey, mainRef } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewNarrative"];
  const { result, error } = await writeNarrative(dbKey, requestTarget(body.repo), body.base || mainRef, body.head || "HEAD", body.markdown);
  if (error) {
    switch (true) {
      case error instanceof NarrativeProblemsError:
        throw createError(400, `The narrative has problems:\n- ${error.problems.join("\n- ")}`, { code: "NARRATIVE_PROBLEMS" });
      case error instanceof GitCommandError:
        throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
      default:
        throw error satisfies never;
    }
  }
  const response: PutBody["putReviewNarrative"][200] = result;
  res.status(200).json(response);
});

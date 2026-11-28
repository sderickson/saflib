import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody as GetBody } from "@saflib/dev-site-spec/operations/getReviewNarrative";
import type { RequestBody, ResponseBody as PutBody } from "@saflib/dev-site-spec/operations/putReviewNarrative";
import { GitCommandError } from "@saflib/git";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { NarrativeProblemsError, readNarrative, writeNarrative } from "../../review/narrative.ts";

export const getReviewNarrativeHandler = createHandler(async (req, res) => {
  const { dbKey, repo_root, product_root, mainRef } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewNarrative"]>;
  const { result, error } = await readNarrative(dbKey, { repo_root, product_root }, query.base || mainRef, query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const response: GetBody["getReviewNarrative"][200] = { narrative: result.narrative, unassigned: result.unassigned };
  res.status(200).json(response);
});

export const putReviewNarrativeHandler = createHandler(async (req, res) => {
  const { dbKey, repo_root, product_root, mainRef } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewNarrative"];
  const { result, error } = await writeNarrative(dbKey, { repo_root, product_root }, body.base || mainRef, body.head || "HEAD", body.markdown);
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

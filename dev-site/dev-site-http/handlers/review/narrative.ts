import { createHandler } from "@saflib/express";
import type { QueryParams, ResponseBody as GetBody } from "@saflib/dev-site-spec/operations/getReviewNarrative";
import type { RequestBody, ResponseBody as PutBody } from "@saflib/dev-site-spec/operations/putReviewNarrative";
import { putReviewNarrative } from "@saflib/dev-site-db/queries/review-narratives/put";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import { getBranchReview } from "@saflib/review/branch/build-review";
import createError from "http-errors";
import { getDevSiteHttpContext } from "../../context.ts";
import { dbFactStore } from "../../lib/fact-store.ts";
import { requestBase, requestTarget } from "../../lib/review/request-target.ts";
import { submoduleRepos } from "../../lib/review/review-target.ts";
import { joinNarrative, readNarrative, storedNarrative } from "../../lib/review/narrative.ts";
import { parseNarrative, resolveBundleCommits } from "../../lib/review/narrative-format.ts";

export const getReviewNarrativeHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getReviewNarrative"]>;
  const target = requestTarget(query.repo);
  const { result, error } = await readNarrative(dbKey, target, await requestBase(target, query.base, query.head), query.head || "HEAD");
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const submodules = submoduleRepos(getDevSiteHttpContext(), query.repo, query.head || "HEAD");
  const response: GetBody["getReviewNarrative"][200] = { narrative: result.narrative, unassigned: result.unassigned, submodules };
  res.status(200).json(response);
});

/** 400 with everything wrong with a narrative, when something is. */
function refuseProblems(problems: string[]) {
  if (problems.length) throw createError(400, `The narrative has problems:\n- ${problems.join("\n- ")}`, { code: "NARRATIVE_PROBLEMS" });
}

/** Replace the branch's narrative with one written in the authoring format. */
export const putReviewNarrativeHandler = createHandler(async (req, res) => {
  const { dbKey } = getDevSiteHttpContext();
  const body = req.body as RequestBody["putReviewNarrative"];
  const target = requestTarget(body.repo);
  const head = body.head || "HEAD";
  const base = await requestBase(target, body.base, body.head);
  const parsed = parseNarrative(body.markdown);
  refuseProblems(parsed.problems);
  const { result: built, error } = await getBranchReview(dbFactStore(dbKey), target, base, head);
  if (error) {
    if (error instanceof GitCommandError) throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    throw error satisfies never;
  }
  const { document, problems } = resolveBundleCommits(parsed.document, built.review.commits.map((c) => c.hash));
  refuseProblems(problems);
  const stored = await storedNarrative(dbKey, target, head);
  if (stored.error) throw createError(400, stored.error.message, { code: "GIT_COMMAND_FAILED" });
  const { result: row } = await putReviewNarrative(dbKey, { branch: stored.result.key, base, document });
  const { narrative, unassigned, stubs } = await joinNarrative(dbKey, target, { ...stored.result, row: row! }, built);
  const response: PutBody["putReviewNarrative"][200] = { narrative: narrative!, unassigned, stubs };
  res.status(200).json(response);
});

import { createHandler } from "@saflib/express";
import type {
  QueryParams,
  ResponseBody,
} from "@saflib/dev-site-spec/operations/getRepoDiff";
import { diffCommits } from "@saflib/git/commits/diff-commits";
import { diffRefs } from "@saflib/git/commits/diff-refs";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import createError from "http-errors";
import { requestTarget } from "../../lib/review/request-target.ts";

export const getRepoDiffHandler = createHandler(async (req, res) => {
  const query = (req.query ?? {}) as NonNullable<QueryParams["getRepoDiff"]>;
  const { repo_root } = requestTarget(query.repo);
  const base = query.base;
  const head = query.head;
  const prefix = typeof query.prefix === "string" ? query.prefix : undefined;

  if (!base) {
    throw createError(400, "base is required", { code: "MISSING_BASE" });
  }
  if (!head) {
    throw createError(400, "head is required", { code: "MISSING_HEAD" });
  }

  if (query.commits && !prefix) {
    throw createError(400, "commits needs prefix", { code: "MISSING_PREFIX" });
  }

  const { result, error } =
    query.commits && prefix
      ? diffCommits(repo_root, base, head, query.commits.split(","), prefix)
      : diffRefs(repo_root, base, head, { pathPrefix: prefix });
  if (error) {
    if (error instanceof GitCommandError) {
      throw createError(400, error.message, { code: "GIT_COMMAND_FAILED" });
    }
    throw error satisfies never;
  }

  const response: ResponseBody["getRepoDiff"][200] = {
    diff: result.text,
    truncated: result.truncated,
  };
  res.status(200).json(response);
});

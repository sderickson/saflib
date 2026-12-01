import { getIssue, IssueNotFoundError } from "@saflib/errors-db";
import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { issuesDbKey, mapIssue, notFound } from "./_helpers.ts";

export const getOpsIssueHandler = createHandler(async function (req, res) {
  const id = String(req.params.id);
  const { result, error } = await getIssue(issuesDbKey(), id);
  if (error) {
    switch (true) {
      case error instanceof IssueNotFoundError:
        notFound(id);
      default:
        throw error satisfies never;
    }
  }
  const response: OpsResponseBody["getOpsIssue"][200] = { issue: mapIssue(result) };
  res.status(200).json(response);
});

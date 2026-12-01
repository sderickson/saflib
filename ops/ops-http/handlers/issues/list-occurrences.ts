import { IssueNotFoundError, listOccurrences } from "@saflib/errors-db";
import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { issuesDbKey, mapOccurrence, notFound } from "./_helpers.ts";

export const listOpsIssueOccurrencesHandler = createHandler(async function (req, res) {
  const id = String(req.params.id);
  const limit = req.query.limit === undefined ? undefined : Number(req.query.limit);
  const { result, error } = await listOccurrences(issuesDbKey(), id, limit);
  if (error) {
    switch (true) {
      case error instanceof IssueNotFoundError:
        notFound(id);
      default:
        throw error satisfies never;
    }
  }
  const response: OpsResponseBody["listOpsIssueOccurrences"][200] = {
    occurrences: result.map(mapOccurrence),
  };
  res.status(200).json(response);
});

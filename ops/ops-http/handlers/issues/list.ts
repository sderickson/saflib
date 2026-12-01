import { listIssues, type IssueLevel, type IssueStatus } from "@saflib/errors-db";
import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { queryDate, queryList, queryString } from "../_helpers.ts";
import { issuesDbKey, mapIssue } from "./_helpers.ts";

export const listOpsIssuesHandler = createHandler(async function (req, res) {
  const q = req.query;
  const { result, error } = await listIssues(issuesDbKey(), {
    statuses: queryList(q.status) as IssueStatus[] | undefined,
    levels: queryList(q.level) as IssueLevel[] | undefined,
    kinds: queryList(q.kind),
    windowSince: queryDate(q.since),
    newInWindow: String(q.new) === "true",
    regressedInWindow: String(q.regressed) === "true",
    sort: queryString(q.sort) as "last_seen" | "first_seen" | "count" | "window_count" | undefined,
    limit: q.limit === undefined ? undefined : Number(q.limit),
    cursor: queryString(q.cursor),
  });
  if (error) throw error satisfies never;
  const response: OpsResponseBody["listOpsIssues"][200] = {
    issues: result.issues.map(mapIssue),
    next_cursor: result.nextCursor,
  };
  res.status(200).json(response);
});

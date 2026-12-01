import { createHandler } from "@saflib/express";
import { listLogGroups, type LogLevel } from "@saflib/node-log-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { queryDate, queryString } from "../_helpers.ts";
import { mapLogGroup } from "./_helpers.ts";

export const listOpsLogGroupsHandler = createHandler(async function (req, res) {
  const { logsDbKey } = opsServiceStorage.getStore()!;
  if (!logsDbKey) throw createError(404, "Logs are not enabled for this product");
  const { result, error } = await listLogGroups(logsDbKey, {
    since: queryDate(req.query.since),
    until: queryDate(req.query.until),
    minLevel: queryString(req.query.level) as LogLevel | undefined,
    q: queryString(req.query.q),
    userId: queryString(req.query.user_id),
    contextId: queryString(req.query.context_id),
    limit: req.query.limit === undefined ? undefined : Number(req.query.limit),
    cursor: queryString(req.query.cursor),
  });
  if (error) throw error satisfies never;
  const response: OpsResponseBody["listOpsLogGroups"][200] = {
    groups: result.groups.map(mapLogGroup),
    next_cursor: result.nextCursor,
  };
  res.status(200).json(response);
});

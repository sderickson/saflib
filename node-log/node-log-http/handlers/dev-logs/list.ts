import { createHandler } from "../_create-handler.ts";
import createError from "http-errors";
import type { DevLogResponseBody } from "@saflib/node-log-spec";
import { getDevLogs } from "@saflib/node-log-service/lib/devLogBuffer";
import { assertDevLogsAvailable, parseAfterId } from "./_helpers.ts";

/** A snapshot of the dev log ring buffer, after `after` and up to `limit` entries. */
export const listDevLogsHandler = createHandler(async (req, res) => {
  assertDevLogsAvailable();
  const afterId = parseAfterId(
    typeof req.query.after === "string" ? req.query.after : undefined,
  );
  const limitRaw =
    typeof req.query.limit === "string" ? req.query.limit : undefined;
  let limit: number | undefined;
  if (limitRaw !== undefined) {
    limit = Number(limitRaw);
    if (!Number.isFinite(limit) || limit < 0) {
      throw createError(400, "Invalid limit");
    }
  }
  const logs = getDevLogs({ afterId, limit });
  res
    .status(200)
    .json({ logs } satisfies DevLogResponseBody["listDevLogs"][200]);
});

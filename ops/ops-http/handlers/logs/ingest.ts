import { createHandler } from "@saflib/express";
import { ingestLogLines, type LogLineInput } from "@saflib/node-log-db";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { parsePlatformLine } from "../../logs-ingest/parse-platform-line.ts";

export const ingestOpsLogsHandler = createHandler(async function (req, res) {
  const { logsDbKey } = opsServiceStorage.getStore()!;
  if (!logsDbKey) throw createError(404, "This product doesn't persist logs");
  const { lines } = req.body as OpsRequestBody["ingestOpsLogs"];
  const kept: LogLineInput[] = [];
  for (const line of lines) {
    const parsed = parsePlatformLine(line);
    if (parsed) kept.push(parsed);
  }
  ingestLogLines(logsDbKey, kept);
  const response: OpsResponseBody["ingestOpsLogs"][200] = { received: lines.length, kept: kept.length };
  res.status(200).json(response);
});

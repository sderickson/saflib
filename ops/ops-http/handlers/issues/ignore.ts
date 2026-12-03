import { createHandler } from "@saflib/express";
import type { OpsRequestBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { callerActor } from "../_helpers.ts";
import { triage } from "./_helpers.ts";

export const ignoreOpsIssueHandler = createHandler(async function (req, res) {
  const body: OpsRequestBody["ignoreOpsIssue"] = req.body;
  const until = body.until ? new Date(body.until) : null;
  if (until && until.getTime() <= Date.now()) throw createError(400, "until must be in the future");
  await triage(req, res, { status: "ignored", actor: callerActor(res), note: body.note, until });
});

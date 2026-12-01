import { createHandler } from "@saflib/express";
import type { OpsRequestBody } from "@saflib/ops-spec";
import { callerActor } from "../_helpers.ts";
import { triage } from "./_helpers.ts";

export const reopenOpsIssueHandler = createHandler(async function (req, res) {
  const body: OpsRequestBody["reopenOpsIssue"] = req.body;
  await triage(req, res, { status: "open", actor: callerActor(res), note: body.note });
});

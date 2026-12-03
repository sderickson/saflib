import { createHandler } from "@saflib/express";
import type { OpsRequestBody } from "@saflib/ops-spec";
import { opsServiceStorage } from "../../context.ts";
import { callerActor } from "../_helpers.ts";
import { triage } from "./_helpers.ts";

export const resolveOpsIssueHandler = createHandler(async function (req, res) {
  const body: OpsRequestBody["resolveOpsIssue"] = req.body;
  // Default: fixed in the build that's running now (the same commit issues
  // record as their version), so a regression is measured from it.
  const resolvedInVersion =
    body.resolved_in_version ?? (await opsServiceStorage.getStore()!.currentBoot)?.commit_root ?? undefined;
  await triage(req, res, {
    status: "resolved",
    actor: callerActor(res),
    note: body.note,
    resolvedInVersion,
  });
});

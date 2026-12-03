import { createHandler } from "@saflib/express";
import { ackSecurityScanRules } from "@saflib/ops-db";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { callerActor } from "../_helpers.ts";
import { mapSecurityScanAck, SECURITY_SCAN_ACK_MAX_DAYS } from "./_helpers.ts";

export const ackOpsSecurityScanFindingsHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = req.body as OpsRequestBody["ackOpsSecurityScanFindings"];
  const now = new Date();
  const until = new Date(body.until);
  if (until <= now) throw createError(400, "The revisit date has to be in the future");
  if (until.getTime() - now.getTime() > SECURITY_SCAN_ACK_MAX_DAYS * 86_400_000) {
    throw createError(400, "The revisit date can be at most a year out");
  }
  const rows = await throwError(
    ackSecurityScanRules(dbKey, {
      kind: body.kind,
      target: body.target,
      rules: body.rules,
      note: body.note,
      until,
      by: callerActor(res),
      at: now,
    }),
  );
  const response: OpsResponseBody["ackOpsSecurityScanFindings"][200] = { acks: rows.map(mapSecurityScanAck) };
  res.status(200).json(response);
});

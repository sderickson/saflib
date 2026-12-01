import { createHandler } from "@saflib/express";
import { OpsAlertNotFoundError, resolveAlert } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { callerActor } from "../_helpers.ts";
import { mapAlert } from "./_helpers.ts";

export const resolveOpsAlertHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const { result, error } = await resolveAlert(dbKey, String(req.params.id), callerActor(res));
  if (error) {
    if (error instanceof OpsAlertNotFoundError) throw createError(404, `No alert with id ${req.params.id}`);
    throw error satisfies never;
  }
  const response: OpsResponseBody["resolveOpsAlert"][200] = { alert: mapAlert(result) };
  res.status(200).json(response);
});

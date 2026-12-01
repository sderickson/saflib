import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { opsServiceStorage } from "../../context.ts";
import { latestDependencies } from "./_helpers.ts";

export const getOpsDependenciesHandler = createHandler(async function (_req, res) {
  const { dbKey, acceptedAdvisories } = opsServiceStorage.getStore()!;
  const response: OpsResponseBody["getOpsDependencies"][200] = {
    dependencies: await latestDependencies(dbKey, new Date(), acceptedAdvisories),
  };
  res.status(200).json(response);
});

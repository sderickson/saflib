import { resolveDiagnosticIssues } from "@saflib/errors-db";
import { createHandler } from "@saflib/express";
import { getSafContext } from "@saflib/node";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { opsServiceStorage } from "../../context.ts";

export const clearOpsDiagnosticsHandler = createHandler(async (_req, res) => {
  const { issuesDbKey } = opsServiceStorage.getStore()!;
  const actor = getSafContext().auth?.userId ?? "diagnostics";
  const resolved = issuesDbKey ? await resolveDiagnosticIssues(issuesDbKey, actor) : 0;
  res.status(200).json({ resolved_issues: resolved } satisfies OpsResponseBody["clearOpsDiagnostics"][200]);
});

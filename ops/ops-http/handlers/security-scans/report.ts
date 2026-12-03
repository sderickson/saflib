import { createHandler } from "@saflib/express";
import { pruneSecurityScans, recordSecurityScan } from "@saflib/ops-db";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import type { OpsCaller } from "../../auth/ops-token-resolver.ts";
import { opsServiceStorage } from "../../context.ts";
import { mapSecurityScan, SECURITY_SCAN_RETENTION_DAYS } from "./_helpers.ts";

export const reportOpsSecurityScanHandler = createHandler(async function (req, res) {
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = req.body as OpsRequestBody["reportOpsSecurityScan"];
  const caller = res.locals.opsToken as OpsCaller;
  const now = new Date();
  const row = await throwError(
    recordSecurityScan(dbKey, {
      kind: body.kind,
      target: body.target,
      status: body.status,
      findings: body.findings,
      summary: body.summary,
      ran_at: new Date(body.ran_at),
      received_at: now,
      reported_by: caller.id,
      commit: body.commit ?? null,
      image: body.image ?? null,
      image_digest: body.image_digest ?? null,
      report_url: body.report_url ?? null,
    }),
  );
  // Reports arrive weekly per scan; pruning on arrival keeps the table small.
  await throwError(pruneSecurityScans(dbKey, new Date(now.getTime() - SECURITY_SCAN_RETENTION_DAYS * 86_400_000)));
  const response: OpsResponseBody["reportOpsSecurityScan"][200] = { scan: mapSecurityScan(row) };
  res.status(200).json(response);
});

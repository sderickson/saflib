import createError from "http-errors";
import { createHandler } from "@saflib/express";
import { auditHttpStorage } from "../../context.ts";
import { getSafContextWithAuth, getSafReporters } from "@saflib/node";
import {
  auditSealResultToJsonBody,
  mapSealPipelineErrorTo500,
} from "./_helpers.ts";

/** Seals the active audit DB for a site admin (`POST /audit-logs/seal`), when the product set it up. */
export const sealAuditLogHandler = createHandler(async (req, res) => {
  const { sealAuditLog, appendFailClosedHttpAuditIfRequired } = auditHttpStorage.getStore()!;
  if (!sealAuditLog) throw createError(404, "Audit sealing is not set up");
  const { auth, requestId } = getSafContextWithAuth();

  try {
    const result = await sealAuditLog({
      userId: auth.userId,
      requestId: requestId ?? "unknown",
    });

    const body = auditSealResultToJsonBody(result);
    const status = result.status === "sealed" ? 200 : 409;
    res.status(status);

    await appendFailClosedHttpAuditIfRequired?.(req, res, {
      responseStatusCode: status,
    });

    res.json(body);
  } catch (err) {
    const { logError } = getSafReporters();
    logError(err instanceof Error ? err : new Error(String(err)));
    res.status(500).json(mapSealPipelineErrorTo500(err));
  }
});

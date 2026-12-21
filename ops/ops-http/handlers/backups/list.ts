import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import type { ExternalBackupsSource } from "../../backups/external.ts";
import { recentBackups } from "../../backups/runner.ts";
import { opsServiceStorage } from "../../context.ts";
import { toResponse } from "./_helpers.ts";

type ListResponse = OpsResponseBody["listOpsBackups"][200];

/** The product's own listing of backups made outside the app; a failure is shown, not thrown. */
async function listExternal(source: ExternalBackupsSource | undefined, since: Date): Promise<ListResponse["external"]> {
  if (!source) return null;
  try {
    const listed = await source.list(since);
    return {
      description: source.description,
      error: null,
      backups: listed
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((b) => ({ name: b.name, created_at: b.createdAt.toISOString(), size_bytes: b.sizeBytes, url: b.url })),
    };
  } catch (e) {
    return { description: source.description, error: e instanceof Error ? e.message : String(e), backups: [] };
  }
}

export const listOpsBackupsHandler = createHandler(async function (req, res) {
  const { backups, externalBackups } = opsServiceStorage.getStore()!;
  const days = Math.min(Math.max(Number(req.query.days ?? 62) || 62, 1), 400);
  const external = await listExternal(externalBackups, new Date(Date.now() - days * 24 * 3_600_000));
  const response: ListResponse = backups
    ? {
        configured: true,
        retention_days: backups.config.retentionDays ?? 14,
        databases: backups.config.databases.map((d) => d.name),
        backups: (await recentBackups(backups, days)).map(toResponse),
        external,
      }
    : { configured: false, retention_days: null, databases: [], backups: [], external };
  res.status(200).json(response);
});

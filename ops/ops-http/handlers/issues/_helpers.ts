import type { DbKey } from "@saflib/drizzle";
import type { IssueGroup, IssueOccurrence } from "@saflib/errors-db";
import { IssueNotFoundError, setIssueStatus, type SetIssueStatusParams } from "@saflib/errors-db";
import type { OpsIssueOccurrenceResponse, OpsIssueResponse } from "@saflib/ops-spec";
import type { Request, Response } from "express";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";

export function issuesDbKey(): DbKey {
  const { issuesDbKey } = opsServiceStorage.getStore()!;
  if (!issuesDbKey) throw createError(404, "Issues are not enabled for this product");
  return issuesDbKey;
}

export function notFound(id: string): never {
  throw createError(404, `No issue with id ${id}`);
}

export async function triage(req: Request, res: Response, params: SetIssueStatusParams) {
  const id = String(req.params.id);
  const { result, error } = await setIssueStatus(issuesDbKey(), id, params);
  if (error) {
    switch (true) {
      case error instanceof IssueNotFoundError:
        notFound(id);
      default:
        throw error satisfies never;
    }
  }
  res.status(200).json({ issue: mapIssue(result) });
}

export const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function mapIssue(g: IssueGroup & { window_count?: number }): OpsIssueResponse {
  return {
    id: g.id,
    fingerprint: g.fingerprint,
    level: g.level,
    kind: g.kind,
    service_name: g.service_name,
    operation_name: g.operation_name,
    first_seen: g.first_seen.toISOString(),
    last_seen: g.last_seen.toISOString(),
    count: g.count,
    window_count: g.window_count ?? 0,
    first_seen_version: g.first_seen_version,
    last_seen_version: g.last_seen_version,
    status: g.status,
    status_note: g.status_note,
    status_changed_at: iso(g.status_changed_at),
    status_changed_by: g.status_changed_by,
    resolved_in_version: g.resolved_in_version,
    ignored_until: iso(g.ignored_until),
    untrusted: { title: g.title },
  };
}

export function mapOccurrence(o: IssueOccurrence): OpsIssueOccurrenceResponse {
  return {
    id: o.id,
    ts: o.ts.toISOString(),
    request_id: o.request_id,
    version: o.version,
    untrusted: { message: o.message, stack: o.stack, fields: o.fields },
  };
}

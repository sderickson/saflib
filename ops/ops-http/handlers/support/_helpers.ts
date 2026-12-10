import type { Response } from "express";
import type { OpsSupportTicket } from "@saflib/ops-spec";
import type { OpsCaller } from "../../auth/ops-token-resolver.ts";
import type { OpsSupportAuthor } from "../../support/source.ts";

const statuses = new Set(["open", "waiting_on_user", "closed"]);

/** `status` as the query parser left it (array or comma-separated), known values only. */
export function parseStatuses(raw: unknown): OpsSupportTicket["status"][] {
  const values = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  return values.map(String).filter((s): s is OpsSupportTicket["status"] => statuses.has(s));
}

/** The calling token, as the author of a draft or note. */
export function supportAuthor(res: Response): OpsSupportAuthor {
  const caller = res.locals.opsToken as OpsCaller;
  return { tokenId: caller.id, tokenName: caller.name };
}

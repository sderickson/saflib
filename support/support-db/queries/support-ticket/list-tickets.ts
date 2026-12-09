import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, desc, eq, inArray, isNull, sql, type SQL } from "drizzle-orm";
import {
  supportTicketTable,
  type SupportTicketEntity,
  type SupportTicketStatus,
} from "#schemas/support-ticket.ts";

/** Which tickets staff want to see. Omitted filters match everything. */
export interface ListTicketsFilter {
  statuses?: SupportTicketStatus[];
  /** A site admin's Kratos id, or `unassigned`. */
  assignee?: string;
}

/** A ticket with how many drafts are waiting for staff to review. */
export type ListedTicket = SupportTicketEntity & { pending_drafts: number };

/**
 * Tickets for staff: `open` first (oldest first, so the longest wait is on
 * top), then `waiting_on_user`, then `closed` (both most recent first).
 */
export const listTickets = queryWrapper(
  async (dbKey: DbKey, filter: ListTicketsFilter = {}): Promise<ReturnsError<ListedTicket[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    const where: SQL[] = [];
    if (filter.statuses?.length) where.push(inArray(supportTicketTable.status, filter.statuses));
    if (filter.assignee === "unassigned") where.push(isNull(supportTicketTable.assignee_user_id));
    else if (filter.assignee) where.push(eq(supportTicketTable.assignee_user_id, filter.assignee));
    // Table-qualified by hand: inside the subquery, a bare "id" would be the draft's.
    const pending = sql<number>`(select count(*) from "support_draft" d where d."ticket_id" = "support_ticket"."id" and d."status" = 'pending')`;
    const rows = db
      .select({ ticket: supportTicketTable, pending_drafts: pending })
      .from(supportTicketTable)
      .where(where.length ? and(...where) : undefined)
      .orderBy(
        sql`case ${supportTicketTable.status} when 'open' then 0 when 'waiting_on_user' then 1 else 2 end`,
        sql`case when ${supportTicketTable.status} = 'open' then ${supportTicketTable.updated_at} end asc`,
        desc(supportTicketTable.updated_at),
      )
      .all();
    return { result: rows.map((r) => ({ ...r.ticket, pending_drafts: Number(r.pending_drafts) })) };
  },
);

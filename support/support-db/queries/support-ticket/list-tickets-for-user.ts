import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { desc, eq } from "drizzle-orm";
import { supportTicketTable, type SupportTicketEntity } from "#schemas/support-ticket.ts";

/** A user's tickets, most recently updated first. */
export const listTicketsForUser = queryWrapper(
  async (dbKey: DbKey, userId: string): Promise<ReturnsError<SupportTicketEntity[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    const tickets = db
      .select()
      .from(supportTicketTable)
      .where(eq(supportTicketTable.user_id, userId))
      .orderBy(desc(supportTicketTable.updated_at), desc(supportTicketTable.id))
      .all();
    return { result: tickets };
  },
);

import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportTicketTable } from "#schemas/support-ticket.ts";

/**
 * Record that the user opened the ticket (`user_read_at`), so staff replies
 * before now count as read. Leaves `updated_at` alone: reading isn't a
 * change. Does nothing for an unknown ticket.
 */
export const markTicketRead = queryWrapper(
  async (dbKey: DbKey, ticketId: string, at: Date = new Date()): Promise<ReturnsError<{ read_at: Date }, never>> => {
    const db = supportDbManager.get(dbKey)!;
    db.update(supportTicketTable).set({ user_read_at: at }).where(eq(supportTicketTable.id, ticketId)).run();
    return { result: { read_at: at } };
  },
);

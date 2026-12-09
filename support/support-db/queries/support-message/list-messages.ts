import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { asc, eq } from "drizzle-orm";
import { supportMessageTable, type SupportMessageEntity } from "#schemas/support-message.ts";

/** A ticket's thread, oldest first. Empty for an unknown ticket. */
export const listMessages = queryWrapper(
  async (dbKey: DbKey, ticketId: string): Promise<ReturnsError<SupportMessageEntity[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    const messages = db
      .select()
      .from(supportMessageTable)
      .where(eq(supportMessageTable.ticket_id, ticketId))
      .orderBy(asc(supportMessageTable.created_at), asc(supportMessageTable.id))
      .all();
    return { result: messages };
  },
);

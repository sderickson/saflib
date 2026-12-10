import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { asc, eq } from "drizzle-orm";
import { supportDraftTable, type SupportDraftEntity } from "#schemas/support-draft.ts";

/** Every draft on a ticket (pending, sent and discarded), oldest first. */
export const listDrafts = queryWrapper(
  async (dbKey: DbKey, ticketId: string): Promise<ReturnsError<SupportDraftEntity[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    const drafts = db
      .select()
      .from(supportDraftTable)
      .where(eq(supportDraftTable.ticket_id, ticketId))
      .orderBy(asc(supportDraftTable.created_at), asc(supportDraftTable.id))
      .all();
    return { result: drafts };
  },
);

import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { asc, eq } from "drizzle-orm";
import { supportNoteTable, type SupportNoteEntity } from "#schemas/support-note.ts";

/** A ticket's staff notes, oldest first. Empty for an unknown ticket. */
export const listNotes = queryWrapper(
  async (dbKey: DbKey, ticketId: string): Promise<ReturnsError<SupportNoteEntity[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    const notes = db
      .select()
      .from(supportNoteTable)
      .where(eq(supportNoteTable.ticket_id, ticketId))
      .orderBy(asc(supportNoteTable.created_at), asc(supportNoteTable.id))
      .all();
    return { result: notes };
  },
);

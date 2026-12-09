import { supportDbManager } from "#instances.ts";
import { SupportDraftNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, eq } from "drizzle-orm";
import { supportDraftTable, type SupportDraftEntity } from "#schemas/support-draft.ts";

/** Returned when the draft isn't a pending draft on that ticket. */
export type DiscardDraftError = SupportDraftNotFoundError;

/** Discard a pending draft; it stays on record as `discarded`. */
export const discardDraft = queryWrapper(
  async (dbKey: DbKey, ticketId: string, draftId: string): Promise<ReturnsError<SupportDraftEntity, DiscardDraftError>> => {
    const db = supportDbManager.get(dbKey)!;
    const draft = db
      .update(supportDraftTable)
      .set({ status: "discarded", updated_at: new Date() })
      .where(
        and(eq(supportDraftTable.id, draftId), eq(supportDraftTable.ticket_id, ticketId), eq(supportDraftTable.status, "pending")),
      )
      .returning()
      .get();
    if (!draft) return { error: new SupportDraftNotFoundError() };
    return { result: draft };
  },
);

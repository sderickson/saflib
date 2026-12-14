import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportTicketTable, type SupportTicketEntity } from "#schemas/support-ticket.ts";

/**
 * The fields a status change, the email toggle, assignment, the work status,
 * the verifier or the reminder job set. Pass `closed_by` with
 * `status: "closed"`, and null when reopening.
 */
export type UpdateTicketPatch = Partial<
  Pick<
    SupportTicketEntity,
    "status" | "closed_by" | "email_updates" | "assignee_user_id" | "reminder_sent_at" | "work_status" | "verifier_user_id"
  >
>;

/** Returned when no ticket has the id. */
export type UpdateTicketError = SupportTicketNotFoundError;

/** Update a ticket's status, email toggle, assignee, work status, verifier or reminder time; bumps `updated_at`. */
export const updateTicket = queryWrapper(
  async (
    dbKey: DbKey,
    id: string,
    patch: UpdateTicketPatch,
  ): Promise<ReturnsError<SupportTicketEntity, UpdateTicketError>> => {
    const db = supportDbManager.get(dbKey)!;
    const ticket = db
      .update(supportTicketTable)
      .set({
        ...patch,
        ...(patch.work_status ? { work_status_changed_at: new Date() } : {}),
        updated_at: new Date(),
      })
      .where(eq(supportTicketTable.id, id))
      .returning()
      .get();
    if (!ticket) return { error: new SupportTicketNotFoundError() };
    return { result: ticket };
  },
);

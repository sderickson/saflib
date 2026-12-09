import type { DbKey } from "@saflib/drizzle";
import type { SupportTicketEntity } from "@saflib/support-db";
import { listTickets } from "@saflib/support-db/queries/support-ticket/list-tickets";
import { updateTicket } from "@saflib/support-db/queries/support-ticket/update-ticket";
import type { SupportNotifier } from "#lib/notifier.ts";
import { notifySafely } from "./notify-safely.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Options for {@link runSupportAutoClose}. */
export interface SupportAutoCloseOptions {
  dbKey: DbKey;
  /** Tells users about the reminder and the close; omit and nobody is told. */
  notifier?: SupportNotifier;
  /** Days waiting on the user before the reminder. Default 7. */
  remindAfterDays?: number;
  /** Days after the reminder before closing. Default 7. */
  closeAfterDays?: number;
  now?: Date;
}

/** When a ticket started waiting on the user: staff's last reply, or the status change. */
function waitingSince(t: SupportTicketEntity): Date {
  return t.last_staff_message_at ?? t.updated_at;
}

/**
 * The reminder and auto-close pass, for a daily job. Only tickets waiting
 * on the user count: one waiting `remindAfterDays` without a reply gets a
 * reminder (`reminder_sent_at`), and one still waiting `closeAfterDays`
 * after that closes with `closed_by: auto`. A reply or status change clears
 * the reminder, so the clock starts over. Returns what it did.
 */
export async function runSupportAutoClose(options: SupportAutoCloseOptions): Promise<{ reminded: string[]; closed: string[] }> {
  const now = options.now ?? new Date();
  const remindBefore = now.getTime() - (options.remindAfterDays ?? 7) * DAY_MS;
  const closeBefore = now.getTime() - (options.closeAfterDays ?? 7) * DAY_MS;
  const { result: waiting, error } = await listTickets(options.dbKey, { statuses: ["waiting_on_user"] });
  if (error) throw error satisfies never;

  const reminded: string[] = [];
  const closed: string[] = [];
  for (const ticket of waiting) {
    if (ticket.reminder_sent_at) {
      if (ticket.reminder_sent_at.getTime() > closeBefore) continue;
      const { result } = await updateTicket(options.dbKey, ticket.id, { status: "closed", closed_by: "auto" });
      if (!result) continue;
      closed.push(ticket.id);
      await notifySafely(options.notifier && (() => options.notifier!.autoClosed(result)));
    } else if (waitingSince(ticket).getTime() <= remindBefore) {
      const { result } = await updateTicket(options.dbKey, ticket.id, { reminder_sent_at: now });
      if (!result) continue;
      reminded.push(ticket.id);
      await notifySafely(options.notifier && (() => options.notifier!.reminder(result)));
    }
  }
  return { reminded, closed };
}

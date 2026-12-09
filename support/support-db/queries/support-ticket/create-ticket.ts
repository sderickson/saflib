import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { supportTicketTable, type SupportTicketEntity } from "#schemas/support-ticket.ts";
import { supportMessageTable, type SupportMessageEntity } from "#schemas/support-message.ts";
import { supportContextTable, type SupportContextValues } from "#schemas/support-context.ts";

/** What a user files: the ticket, its first message, and the context the app attached. */
export interface CreateTicketParams {
  /** Kratos identity id of the user filing it. */
  userId: string;
  subject: string;
  body: string;
  emailUpdates: boolean;
  context: { defaults: SupportContextValues; product: SupportContextValues };
}

/** The new ticket (`open`) and its first message. */
export interface CreateTicketData {
  ticket: SupportTicketEntity;
  message: SupportMessageEntity;
}

/** Create a ticket with its first message and context, in one transaction. */
export const createTicket = queryWrapper(
  async (
    dbKey: DbKey,
    params: CreateTicketParams,
  ): Promise<ReturnsError<CreateTicketData, never>> => {
    const db = supportDbManager.get(dbKey)!;
    const now = new Date();
    return db.transaction((tx) => {
      const ticket = tx
        .insert(supportTicketTable)
        .values({
          user_id: params.userId,
          subject: params.subject,
          status: "open",
          email_updates: params.emailUpdates,
          created_at: now,
          updated_at: now,
          last_user_message_at: now,
        })
        .returning()
        .all()[0]!;
      const message = tx
        .insert(supportMessageTable)
        .values({
          ticket_id: ticket.id,
          author_kind: "user",
          author_user_id: params.userId,
          body: params.body,
          created_at: now,
        })
        .returning()
        .all()[0]!;
      tx.insert(supportContextTable)
        .values({
          ticket_id: ticket.id,
          defaults: params.context.defaults,
          product: params.context.product,
          created_at: now,
        })
        .run();
      return { result: { ticket, message } };
    });
  },
);

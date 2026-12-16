import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import { sql, type SQL } from "drizzle-orm";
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
  /**
   * Letters naming the product, so tickets read `<PREFIX>-<n>` and can be told
   * apart across products. Without one they're numbered `1`, `2`, ...
   */
  idPrefix?: string;
}

/** What a ticket id prefix may be: a letter, then letters and digits. */
export const TICKET_ID_PREFIX = /^[A-Za-z][A-Za-z0-9]*$/;

/** The new ticket (`open`) and its first message. */
export interface CreateTicketData {
  ticket: SupportTicketEntity;
  message: SupportMessageEntity;
}

/**
 * Create a ticket with its first message and context, in one transaction.
 * Its id is the next number after the highest numbered ticket's, with the
 * prefix if given (`DESK-7`). Tickets from before numbering keep their
 * random ids and don't count.
 */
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
          id: nextTicketId(params.idPrefix, (query) => tx.get(query)),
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


/**
 * `<prefix>-<n>` (or `<n>`) for one more than the highest `n` already used.
 * Runs inside the insert's transaction, which SQLite serializes.
 */
function nextTicketId(
  prefix: string | undefined,
  get: (query: SQL) => { highest: number | null } | undefined,
): string {
  const head = prefix ? `${prefix}-` : "";
  const row = get(sql`
    SELECT MAX(CAST(substr(id, ${head.length + 1}) AS INTEGER)) AS highest
    FROM support_ticket
    WHERE id GLOB ${head + "[0-9]*"}
      AND substr(id, ${head.length + 1}) NOT GLOB '*[^0-9]*'
  `);
  return `${head}${(row?.highest ?? 0) + 1}`;
}

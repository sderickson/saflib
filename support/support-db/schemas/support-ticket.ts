import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";

/**
 * `open`: waiting on staff. `waiting_on_user`: staff replied and the ball is
 * in the user's court (the only status the auto-close job acts on).
 * `closed`: closed by the user, staff or the job; a user reply reopens it.
 */
export const supportTicketStatuses = ["open", "waiting_on_user", "closed"] as const;

/** Where a ticket is; see {@link supportTicketStatuses}. */
export type SupportTicketStatus = (typeof supportTicketStatuses)[number];

/** Who closed a ticket: the user, staff, or the auto-close job. */
export const supportTicketClosers = ["user", "staff", "auto"] as const;

/** Who closed a ticket; see {@link supportTicketClosers}. */
export type SupportTicketCloser = (typeof supportTicketClosers)[number];

/**
 * Where staff are with the work behind a ticket, separate from the
 * conversation's {@link supportTicketStatuses}: `unassigned`, `assigned`,
 * `in_progress` (being fixed), `deployed` (the fix is live; a deploy whose
 * commits name the ticket sets it) and `verified` (someone checked the fix).
 * Whoever has the next step is the assignee; there's no separate verifier.
 */
export const supportTicketWorkStatuses = [
  "unassigned",
  "assigned",
  "in_progress",
  "deployed",
  "verified",
] as const;

/** Where the work on a ticket is; see {@link supportTicketWorkStatuses}. */
export type SupportTicketWorkStatus = (typeof supportTicketWorkStatuses)[number];

/** A support request a signed-in user filed. */
export interface SupportTicketEntity {
  id: string;
  /** Kratos identity id of the user who filed it. */
  user_id: string;
  subject: string;
  status: SupportTicketStatus;
  /**
   * Kratos identity id of the site admin with the next step (fixing it,
   * then checking the fix once deployed), if any.
   */
  assignee_user_id: string | null;
  /** Where the work behind it is; see {@link supportTicketWorkStatuses}. */
  work_status: SupportTicketWorkStatus;
  /**
   * When `work_status` last changed. A deploy marks the ticket deployed only
   * for a commit made after it, so a fix that was kicked back isn't marked
   * deployed again by the commit that didn't work.
   */
  work_status_changed_at: Date | null;
  /** Unused (tickets no longer have a verifier); dropped in the next release. */
  verifier_user_id: string | null;
  /** Set when closed; cleared when reopened. */
  closed_by: SupportTicketCloser | null;
  /** Whether the user gets an email when staff reply (and before auto-close). */
  email_updates: boolean;
  created_at: Date;
  updated_at: Date;
  last_user_message_at: Date | null;
  last_staff_message_at: Date | null;
  /** When the auto-close reminder went out; cleared when the user replies. */
  reminder_sent_at: Date | null;
  /** When the user last opened the ticket; a staff reply after it is unread. */
  user_read_at: Date | null;
}

export const supportTicketTable = sqliteTable(
  "support_ticket",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    user_id: text("user_id").notNull(),
    subject: text("subject").notNull(),
    status: text("status", { enum: supportTicketStatuses }).notNull(),
    assignee_user_id: text("assignee_user_id"),
    work_status: text("work_status", { enum: supportTicketWorkStatuses })
      .notNull()
      .default("unassigned"),
    work_status_changed_at: integer("work_status_changed_at", {
      mode: "timestamp_ms",
    }),
    // Unused: tickets no longer have a verifier. Kept for one release so the
    // previous release's code still finds it during a blue-green deploy; drop
    // it in the next release with a `-- saf: contract` migration.
    verifier_user_id: text("verifier_user_id"),
    closed_by: text("closed_by", { enum: supportTicketClosers }),
    email_updates: integer("email_updates", { mode: "boolean" }).notNull(),
    created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updated_at: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
    last_user_message_at: integer("last_user_message_at", { mode: "timestamp_ms" }),
    last_staff_message_at: integer("last_staff_message_at", { mode: "timestamp_ms" }),
    reminder_sent_at: integer("reminder_sent_at", { mode: "timestamp_ms" }),
    user_read_at: integer("user_read_at", { mode: "timestamp_ms" }),
  },
  (t) => [
    index("support_ticket_user_idx").on(t.user_id, t.updated_at),
    index("support_ticket_status_idx").on(t.status, t.updated_at),
  ],
);

export type SupportTicketEntityTest = Expect<
  Equal<SupportTicketEntity, typeof supportTicketTable.$inferSelect>
>;

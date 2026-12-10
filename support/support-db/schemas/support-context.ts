import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { supportTicketTable } from "./support-ticket.ts";

/** A JSON object of context values, as the client collected them. */
export type SupportContextValues = Record<string, unknown>;

/**
 * What the app attached when the ticket was filed: the same object the
 * support dialog showed the user. One row per ticket, written with it.
 */
export interface SupportContextEntity {
  ticket_id: string;
  /** Collected by the support library: route, app version, browser, viewport, locale, time zone. */
  defaults: SupportContextValues;
  /** Added by the product, app-wide or by the page the user was on. */
  product: SupportContextValues;
  created_at: Date;
}

export const supportContextTable = sqliteTable("support_context", {
  ticket_id: text("ticket_id")
    .primaryKey()
    .references(() => supportTicketTable.id),
  defaults: text("defaults", { mode: "json" }).$type<SupportContextValues>().notNull(),
  product: text("product", { mode: "json" }).$type<SupportContextValues>().notNull(),
  created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export type SupportContextEntityTest = Expect<
  Equal<SupportContextEntity, typeof supportContextTable.$inferSelect>
>;

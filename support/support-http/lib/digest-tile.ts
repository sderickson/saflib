import type { DbKey } from "@saflib/drizzle";
import { listTickets } from "@saflib/support-db/queries/support-ticket/list-tickets";

/** Same shape as `@saflib/ops-http`'s `DigestTileProvider`. */
export interface SupportDigestTileProvider {
  key: string;
  label: string;
  group: "customers";
  tiles: (ctx: { since: Date }) => Promise<{
    key: string;
    group: "customers";
    label: string;
    value: string;
    detail: string;
    tone: "ok" | "todo";
  }>;
}

/**
 * Support tile for the admin Overview: tickets waiting on staff and drafts
 * to review. Ordinary work, so `todo` (never counts toward attention).
 */
export function supportDigestTile(options: { getDbKey: () => DbKey }): SupportDigestTileProvider {
  return {
    key: "support",
    label: "Support tickets",
    group: "customers",
    async tiles() {
      const { result, error } = await listTickets(options.getDbKey(), { statuses: ["open"] });
      if (error) throw error satisfies never;
      const drafts = result.reduce((n, t) => n + t.pending_drafts, 0);
      return {
        key: "support",
        group: "customers",
        label: "Support tickets",
        value: `${result.length} waiting`,
        detail: drafts ? `${drafts} draft${drafts === 1 ? "" : "s"} to review` : "No drafts to review",
        tone: result.length ? "todo" : "ok",
      };
    },
  };
}

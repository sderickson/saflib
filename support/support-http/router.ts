import express from "express";
import { createErrorMiddleware } from "@saflib/express";
import type { DbKey, DbOptions } from "@saflib/drizzle";
import { createFixedWindowLimiter, type RateLimitStore } from "@saflib/rate-limit";
import { supportDb } from "@saflib/support-db";
import { TICKET_ID_PREFIX } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";
import { supportServiceStorage } from "./context.ts";
import type { SupportNotifier } from "./lib/notifier.ts";

/** Options for {@link createSupportRouter}. */
export interface SupportRouterOptions {
  /** Connection to the support DB; connects with `dbOptions` when omitted. */
  dbKey?: DbKey;
  /** Options for connecting to the support DB when `dbKey` is omitted. */
  dbOptions?: DbOptions;
  /**
   * Where per-user write counts live (tickets plus replies). Defaults to
   * memory; give a SQLite store on the shared volume so both blue-green
   * colors share counts.
   */
  rateLimitStore?: RateLimitStore;
  /** Tickets plus replies a user may send per hour. Default 20. */
  writesPerHour?: number;
  /** Tells people about ticket activity (link-only emails); omit and nobody is told. */
  notifier?: SupportNotifier;
  /**
   * Letters naming the product, so new tickets read `DESK-7` and people can
   * tell which product a ticket is from. Without one, new tickets are
   * numbered `1`, `2`, ... Tickets from before numbering keep their ids.
   */
  ticketIdPrefix?: string;
  /** The handler groups to mount; defaults to all of them. Route tests mount one. */
  mounts?: GroupRouterMount[];
}

const supportPrefixes = ["/support", "/admin/support", "/maintenance/support-auto-close"];

/**
 * The support routes: `/support/*` for the signed-in user's own tickets and
 * `/admin/support/*` for site admins answering them, and
 * `POST /maintenance/support-auto-close` for the daily cron job.
 * Other paths fall through, so mount it beside the product's other routers.
 */
export function createSupportRouter(options: SupportRouterOptions = {}) {
  if (options.ticketIdPrefix !== undefined && !TICKET_ID_PREFIX.test(options.ticketIdPrefix)) {
    throw new Error(`ticketIdPrefix "${options.ticketIdPrefix}" must be a letter, then letters and digits.`);
  }
  const router = express.Router();
  const dbKey = options.dbKey ?? supportDb.connect(options.dbOptions);
  const writeLimiter = createFixedWindowLimiter({
    limit: options.writesPerHour ?? 20,
    windowMs: 60 * 60 * 1000,
    store: options.rateLimitStore,
  });
  const context = {
    dbKey,
    writeLimiter,
    notifier: options.notifier,
    ticketIdPrefix: options.ticketIdPrefix,
  };

  for (const prefix of supportPrefixes) {
    router.use(prefix, (_req, _res, next) => {
      supportServiceStorage.run(context, () => next());
    });
  }
  for (const mount of options.mounts ?? groupRouterMounts()) {
    router.use(mount.createRouter());
  }
  router.use(supportPrefixes, createErrorMiddleware());
  return router;
}

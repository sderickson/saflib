import { AsyncLocalStorage } from "async_hooks";
import type { DbKey } from "@saflib/drizzle";
import type { FixedWindowLimiter } from "@saflib/rate-limit";
import type { SupportNotifier } from "./lib/notifier.ts";

/** What every support handler needs, set per request by the router. */
export interface SupportServiceContext {
  dbKey: DbKey;
  /** Counts tickets and replies per user; over the limit is a 429. */
  writeLimiter: FixedWindowLimiter;
  /** Tells people about activity; absent means nobody is told. */
  notifier?: SupportNotifier;
  /** New tickets' ids read `<prefix>-<n>`; plain numbers without one. */
  ticketIdPrefix?: string;
}

export const supportServiceStorage = new AsyncLocalStorage<SupportServiceContext>();

import { Router } from "express";
import { getAnalyticsClient, type AnalyticsService } from "@saflib/analytics-service";
import {
  createFixedWindowLimiter,
  createMemoryStore,
  createSqliteStore,
  type RateLimitStore,
} from "@saflib/rate-limit";
import { productEventsStorage, type ProductEventsContext } from "./context.ts";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";

export { MAX_CONTEXT_BYTES } from "./handlers/product-events/record.ts";

/** Options for {@link createProductEventsRouter}: which events browsers may send, and rate limits. */
export interface ProductEventsRouterOptions {
  /**
   * Event names browsers may send: the product's typed event union. Others
   * get a 400. Omit to accept any well-formed name (not recommended in
   * production: anyone can post).
   */
  allowedEvents?: readonly string[];
  /**
   * SQLite file for rate-limit counts, on the shared data volume so restarts
   * and blue/green share them. Omit for per-process counts (tests, dev).
   */
  rateLimitDbPath?: string;
  /** Per-minute limits. Defaults: 300 per signed-in user, 60 per IP, 600 for all anonymous traffic. */
  limits?: { perUser?: number; perIp?: number; anonymous?: number };
  /** Defaults to the process analytics client. */
  getAnalytics?: () => AnalyticsService;
  /** The handler groups to mount; defaults to all of them (route tests mount one). */
  mounts?: GroupRouterMount[];
}

/**
 * `POST /product-events`: browser product events, recorded like server-side
 * ones (logs DB, Prometheus counter, the analytics vendor). Mounts every
 * group in `routers.ts` with this router's settings in context.
 */
export function createProductEventsRouter(options: ProductEventsRouterOptions = {}): Router {
  const store = (name: string): RateLimitStore =>
    options.rateLimitDbPath ? createSqliteStore({ path: options.rateLimitDbPath, name }) : createMemoryStore();
  const minute = 60_000;
  const context: ProductEventsContext = {
    allowed: options.allowedEvents ? new Set(options.allowedEvents) : undefined,
    getAnalytics: options.getAnalytics ?? getAnalyticsClient,
    limiters: {
      perUser: createFixedWindowLimiter({ limit: options.limits?.perUser ?? 300, windowMs: minute, store: store("product-events:user") }),
      perIp: createFixedWindowLimiter({ limit: options.limits?.perIp ?? 60, windowMs: minute, store: store("product-events:ip") }),
      anonymous: createFixedWindowLimiter({
        limit: options.limits?.anonymous ?? 600,
        windowMs: minute,
        store: store("product-events:anonymous"),
      }),
    },
  };

  const router = Router();
  router.use("/product-events", (_req, _res, next) => {
    productEventsStorage.run(context, () => next());
  });
  for (const mount of options.mounts ?? groupRouterMounts()) {
    router.use(mount.createRouter());
  }
  return router;
}

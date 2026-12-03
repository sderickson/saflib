import { AsyncLocalStorage } from "node:async_hooks";
import type { AnalyticsService } from "@saflib/analytics-service";
import type { FixedWindowLimiter } from "@saflib/rate-limit";

/** What the product-events handlers need, set per router by `createProductEventsRouter`. */
export interface ProductEventsContext {
  /** Event names browsers may send; undefined accepts any well-formed name. */
  allowed?: ReadonlySet<string>;
  getAnalytics: () => AnalyticsService;
  limiters: { perUser: FixedWindowLimiter; perIp: FixedWindowLimiter; anonymous: FixedWindowLimiter };
}

export const productEventsStorage = new AsyncLocalStorage<ProductEventsContext>();

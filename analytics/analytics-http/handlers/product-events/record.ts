import type { Request } from "express";
import createError from "http-errors";
import { createHandler } from "@saflib/express";
import { getSafContext } from "@saflib/node";
import type { AnalyticsRequestBody } from "@saflib/analytics-spec";
import { productEventsStorage } from "../../context.ts";
import { productEventsRateLimited } from "../../lib/metrics.ts";

/** Largest `context` (the event's properties) accepted, as JSON. */
export const MAX_CONTEXT_BYTES = 2048;

/** Records one browser product event, rate limited per user, per IP and for all anonymous traffic. */
export const recordProductEventHandler = createHandler(async (req: Request, res) => {
  const { allowed, getAnalytics, limiters } = productEventsStorage.getStore()!;
  const { product_event: event } = req.body as AnalyticsRequestBody["recordProductEvent"];
  if (allowed && !allowed.has(event.event)) throw createError(400, "Unknown product event");
  if (event.context && JSON.stringify(event.context).length > MAX_CONTEXT_BYTES) {
    throw createError(400, "Product event properties are too large");
  }

  const userId = getSafContext().auth?.userId?.trim() || null;
  let ok: boolean;
  if (userId) {
    ok = limiters.perUser.hit(userId);
  } else {
    // Per IP first, so one noisy client doesn't use up everyone's share.
    ok = limiters.perIp.hit(req.ip ?? "unknown") && limiters.anonymous.hit("all");
  }
  if (!ok) {
    productEventsRateLimited.inc({ who: userId ? "user" : "anonymous" });
    throw createError(429, "Too many product events");
  }

  const analytics = getAnalytics();
  if (userId) analytics.capture(event);
  else analytics.captureAnonymous(event);
  res.status(204).end();
});

import { findActiveGraphKey } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import createError from "http-errors";
import { createFixedWindowLimiter } from "../../auth/rate-limit.ts";
import { opsServiceStorage } from "../../context.ts";
import { renderGraphSvg, type GraphSeries } from "../../graphs/render-svg.ts";
import { verifyGraphSignature, type GraphLinkParams } from "../../graphs/signing.ts";
import { enforceSeriesCap, promGet, validateRange } from "../../metrics/prometheus.ts";
import { widenRangeSelectors } from "../../metrics/rate-window.ts";

/** Graph images are public (signed), so cap renders per IP. */
export const imageLimiter = createFixedWindowLimiter({ limit: 60, windowMs: 60_000 });

export function metricsConfig() {
  const { metrics } = opsServiceStorage.getStore()!;
  if (!metrics) throw createError(404, "Metrics are not enabled for this product");
  return metrics;
}

/** A step giving about 300 points, rounded to whole minutes. */
export function defaultStep(rangeSeconds: number): number {
  return Math.max(60, Math.ceil(rangeSeconds / 300 / 60) * 60);
}

export async function renderSignedGraph(query: Record<string, unknown>, ip: string): Promise<string> {
  const config = metricsConfig();
  if (!imageLimiter.hit(ip)) throw createError(429, "Too many graph requests");
  const { dbKey } = opsServiceStorage.getStore()!;
  const params: GraphLinkParams = {
    q: String(query.q),
    start: Number(query.start),
    end: Number(query.end),
    step: Number(query.step),
    w: Number(query.w),
    h: Number(query.h),
    title: query.title === undefined ? "" : String(query.title),
  };
  const kid = String(query.kid);
  const key = await throwError(findActiveGraphKey(dbKey, kid));
  if (!key || !verifyGraphSignature(params, kid, key.secret, String(query.sig))) {
    throw createError(403, "Invalid or revoked graph link");
  }
  validateRange(params.start, params.end, params.step);
  const data = (await promGet(
    config,
    "/api/v1/query_range",
    new URLSearchParams({
      query: widenRangeSelectors(params.q, params.step),
      start: String(params.start),
      end: String(params.end),
      step: String(params.step),
    }),
  )) as { result: GraphSeries[] };
  const series = Array.isArray(data.result) ? data.result : [];
  enforceSeriesCap(series.length);
  return renderGraphSvg({
    series,
    start: params.start,
    end: params.end,
    width: params.w,
    height: params.h,
    title: params.title || undefined,
  });
}

/** Signed links always show the same graph, so caches may keep them. */
export const IMMUTABLE = "public, max-age=31536000, immutable";

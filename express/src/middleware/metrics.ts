import {
  getServiceName,
  latencyBuckets,
  observeBackgroundRequest,
  statusClass,
} from "@saflib/node";
import promBundle from "express-prom-bundle";
import { Router } from "express";
import type { NextFunction, Request, Response } from "express";
import { isInternalRequest } from "../markInternal.ts";

/** Path label: Express route template from OpenAPI, or "unspecified" when no spec match. */
function normalizeMetricPath(req: Request): string {
  const expressRoute = req.openapi?.expressRoute;
  if (typeof expressRoute === "string" && expressRoute.length > 0) {
    return expressRoute;
  }
  return "unspecified";
}

/** A server-sent events stream (open until the client disconnects). */
function isStreamingResponse(res: Response): boolean {
  const contentType = res.getHeader("content-type");
  return (
    typeof contentType === "string" &&
    contentType.startsWith("text/event-stream")
  );
}

function isDevelopment(): boolean {
  return process.env.DEPLOYMENT_NAME === "development";
}

function shouldBlockExternalMetricsAccess(req: Request): boolean {
  if (isDevelopment()) return false;
  return Boolean(req.headers["x-forwarded-host"]);
}

const promRecordingMiddleware = promBundle({
  autoregister: false,
  includeMethod: true,
  includePath: true,
  includeStatusCode: true,
  customLabels: {
    service_name: "",
    operation_id: "",
  },
  includeUp: true,
  // Standard latency buckets; status codes grouped into classes (2xx, 4xx, ...)
  // so the finer buckets don't multiply series.
  buckets: latencyBuckets,
  formatStatusCode: (res) => statusClass(res.statusCode),
  normalizePath: normalizeMetricPath,
  // Streaming responses (server-sent events) stay open by design, for as long
  // as the client listens; counting them would swamp the latency and rate of
  // requests that are meant to answer immediately (one 30s stream outweighs
  // thousands of 50ms requests at p95).
  //
  // Requests on the internal listener (job deliveries and other in-process
  // callers) are background work, slow by design (LLM calls, PDF tools):
  // they go to their own histogram below, so the request latency, alerts and
  // the slowest-endpoint numbers are what people wait on.
  bypass: {
    onFinish: (req, res) => isStreamingResponse(res) || isInternalRequest(req),
  },
  transformLabels: (labels, req) => {
    labels.service_name = getServiceName();
    const opId = req.openapi?.schema?.operationId;
    labels.operation_id = typeof opId === "string" ? opId : "";
    return labels;
  },
});

/** Serves `/metrics` with a forwarded-host gate outside development. */
export const metricsRouter = Router();

metricsRouter.get("/metrics", (req, res, next) => {
  if (shouldBlockExternalMetricsAccess(req)) {
    res.status(403).end();
    return;
  }
  promRecordingMiddleware.metricsMiddleware(req, res, next);
});

/** Times requests on the internal listener into the background histogram. */
function recordBackgroundRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!isInternalRequest(req)) {
    next();
    return;
  }
  const started = process.hrtime.bigint();
  res.once("finish", () => {
    if (isStreamingResponse(res)) return;
    const opId = req.openapi?.schema?.operationId;
    const seconds = Number(process.hrtime.bigint() - started) / 1e9;
    observeBackgroundRequest(seconds, {
      operation_id: typeof opId === "string" ? opId : "",
      method: req.method,
      path: normalizeMetricPath(req),
      status_code: statusClass(res.statusCode),
    });
  });
  next();
}

/**
 * RED metrics collection plus gated `/metrics` exposition. Requests on the
 * internal listener are timed into `saf_background_request_duration_seconds`
 * (see `observeBackgroundRequest` in `@saflib/node`) instead of
 * `http_request_duration_seconds`.
 */
export const metricsMiddleware = [
  metricsRouter,
  promRecordingMiddleware,
  recordBackgroundRequest,
];

import type { LogLevel, LogLineInput } from "@saflib/node-log-db";

/** One raw line as the log shipper posts it (`POST /ops/logs/ingest`). */
export interface PlatformLine {
  /** The platform service that wrote it (`caddy`, `kratos`). */
  source: string;
  /** When the shipper received it; a timestamp inside the line wins. */
  ts?: string;
  line: string;
}

/** Edge access lines this slow are kept even when they succeeded. */
export const SLOW_EDGE_REQUEST_SECONDS = 2;

const LEVELS: Record<string, LogLevel> = {
  panic: "error",
  fatal: "error",
  error: "error",
  warn: "warn",
  warning: "warn",
  info: "info",
  debug: "debug",
  trace: "silly",
};

/** Keys every format repeats on each line, already captured in columns. */
const COMMON_KEYS = new Set(["level", "ts", "time", "msg", "message", "logger"]);
/**
 * Caddy's notes on each config load about servers that are plain HTTP on
 * purpose (a placeholder site, an internal metrics listener): kept, as info.
 */
const CADDY_NOTICES = new Set([
  "HTTP/2 skipped because it requires TLS",
  "HTTP/3 skipped because it requires TLS",
  "server is listening only on the HTTP port, so no automatic HTTPS will be applied to this server",
]);

/** Kratos stamps these on every line; they say nothing about the line. */
const KRATOS_KEYS = new Set(["audience", "service_name", "service_version"]);

type Json = Record<string, unknown>;

function isObject(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function str(v: unknown, max = 500): string | null {
  return typeof v === "string" && v !== "" ? v.slice(0, max) : null;
}

function serviceName(source: string): string {
  return source.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 64) || "platform";
}

function levelOf(v: unknown): LogLevel {
  return (typeof v === "string" && LEVELS[v.toLowerCase()]) || "info";
}

function timeOf(obj: Json | null, fallback: string | undefined): Date {
  const candidates: unknown[] = [obj?.ts, obj?.time, fallback];
  for (const c of candidates) {
    // Caddy writes seconds since the epoch as a float.
    const d = typeof c === "number" ? new Date(c * 1000) : typeof c === "string" ? new Date(c) : null;
    if (d && !Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

/**
 * The path with each query value masked, so tokens in links (recovery,
 * verification) never reach the logs: `/r?flow=…&token=…`.
 */
export function maskQuery(uri: string): string {
  const q = uri.indexOf("?");
  if (q < 0) return uri;
  const keys = uri
    .slice(q + 1)
    .split("&")
    .filter(Boolean)
    .map((pair) => `${pair.split("=")[0]}=…`);
  return `${uri.slice(0, q)}?${keys.join("&")}`;
}

function rest(obj: Json, skip: Set<string>): Json | undefined {
  const out: Json = {};
  for (const [k, v] of Object.entries(obj)) {
    if (!COMMON_KEYS.has(k) && !skip.has(k)) out[k] = v;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * A Caddy access line (`logger: http.log.access…`): kept for 4xx (but a fast
 * 499), 5xx and slow requests, otherwise null. Carries the edge's request id (Caddy's
 * `log_append request_id {http.request.uuid}`, the same id it sends the app
 * as `X-Request-ID`) so it joins the app's request group.
 */
function parseCaddyAccess(obj: Json, ts: Date, service: string): LogLineInput | null {
  const status = typeof obj.status === "number" ? obj.status : 0;
  const seconds = typeof obj.duration === "number" ? obj.duration : 0;
  const slow = seconds >= SLOW_EDGE_REQUEST_SECONDS;
  // 499: the client went away first (a browser cancelling asset requests on
  // navigation). Only a slow one says something: someone gave up waiting.
  const failed = status >= 400 && status !== 499;
  if (!failed && !slow) return null;

  const req = isObject(obj.request) ? obj.request : {};
  const method = str(req.method, 16) ?? "?";
  const host = str(req.host, 253) ?? "";
  const path = maskQuery(str(req.uri, 2000) ?? "");
  const headers = isObject(req.headers) ? req.headers : {};
  const userAgent = Array.isArray(headers["User-Agent"]) ? str(headers["User-Agent"][0], 200) : null;
  const requestId = str(obj.request_id, 100) ?? str(obj.uuid, 100);

  return {
    ts,
    level: status >= 500 ? "error" : slow ? "warn" : "info",
    service_name: service,
    subsystem_name: str(obj.logger, 100),
    operation_name: "access",
    request_id: requestId,
    context_kind: requestId ? "request" : null,
    context_id: requestId,
    message: `${method} ${host}${path.split("?")[0]} ${status}`,
    fields: {
      method,
      host,
      path,
      status,
      duration_ms: Math.round(seconds * 10_000) / 10,
      proto: str(req.proto, 16),
      user_agent: userAgent,
      size: typeof obj.size === "number" ? obj.size : null,
    },
  };
}

/**
 * Kratos's `http_request` minus the client's address, its headers (cookies
 * are already masked, but the rest says little) and the query (tokens):
 * the same as the app records about a request.
 */
function slimRequest(httpRequest: Json | null): Json | undefined {
  if (!httpRequest) return undefined;
  return {
    http_request: {
      method: str(httpRequest.method, 16),
      host: str(httpRequest.host, 253),
      path: str(httpRequest.path, 2000),
    },
  };
}

/**
 * Caddy's `request` on a runtime line (a proxy error) minus the client's
 * address and headers (cookies, identity, the visitor's IP and browser):
 * the same as an access line keeps.
 */
function slimCaddyRequest(request: unknown): Json | undefined {
  if (!isObject(request)) return undefined;
  return {
    request: {
      method: str(request.method, 16),
      host: str(request.host, 253),
      path: maskQuery(str(request.uri, 2000) ?? ""),
    },
  };
}

/**
 * A proxied stream (server-sent events) the client closed: the browser
 * leaving the page, like a fast 499. Caddy warns about each one.
 */
function isClientGone(obj: Json): boolean {
  return obj.msg === "aborting with incomplete response" && typeof obj.error === "string" && obj.error.endsWith("context canceled");
}

/**
 * Turns one shipped line into a log line, or null when it's filtered out
 * (an edge access line for a fast request that succeeded, a stream the
 * client closed) or blank. Knows
 * Caddy's JSON (access and runtime lines) and Kratos's (logrus JSON, whose
 * request lines carry the edge's `x-request-id`); anything else is kept as
 * a plain `info` message, with a logfmt `level=` honoured.
 */
export function parsePlatformLine(input: PlatformLine): LogLineInput | null {
  const raw = input.line.trim();
  if (raw === "") return null;
  const service = serviceName(input.source);

  let obj: Json | null = null;
  if (raw.startsWith("{")) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isObject(parsed)) obj = parsed;
    } catch {
      // Not JSON after all; kept as text below.
    }
  }
  const ts = timeOf(obj, input.ts);

  if (!obj) {
    return {
      ts,
      level: levelOf(/\blevel=(\w+)/.exec(raw)?.[1]),
      service_name: service,
      message: raw,
    };
  }

  const logger = str(obj.logger, 100);
  if (logger?.startsWith("http.log.access")) return parseCaddyAccess(obj, ts, service);
  if (isClientGone(obj)) return null;
  const notice = typeof obj.msg === "string" && CADDY_NOTICES.has(obj.msg);

  const httpRequest = isObject(obj.http_request) ? obj.http_request : null;
  const reqHeaders = httpRequest && isObject(httpRequest.headers) ? httpRequest.headers : null;
  const requestId = reqHeaders ? str(reqHeaders["x-request-id"], 100) : null;

  return {
    ts,
    level: notice ? "info" : levelOf(obj.level),
    service_name: service,
    subsystem_name: logger,
    request_id: requestId,
    context_kind: requestId ? "request" : null,
    context_id: requestId,
    message: str(obj.msg, 4000) ?? str(obj.message, 4000) ?? raw.slice(0, 4000),
    fields: { ...rest(obj, KRATOS_KEYS), ...slimRequest(httpRequest), ...slimCaddyRequest(obj.request) },
  };
}

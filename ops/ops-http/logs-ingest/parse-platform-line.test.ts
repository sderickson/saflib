import { describe, expect, it } from "vitest";
import { maskQuery, parsePlatformLine } from "./parse-platform-line.ts";

function access(fields: Record<string, unknown>) {
  return JSON.stringify({
    ts: 1796363000.5,
    logger: "http.log.access.log1",
    request: { method: "POST", host: "api.example.com", uri: "/x", proto: "HTTP/2.0", headers: { "User-Agent": ["curl/8"] } },
    status: 200,
    duration: 0.01,
    ...fields,
  });
}

describe("parsePlatformLine", () => {
  it("drops fast, successful edge requests", () => {
    expect(parsePlatformLine({ source: "caddy", line: access({}) })).toBeNull();
  });

  it("drops a fast 499 (the client went away) but keeps a slow one", () => {
    expect(parsePlatformLine({ source: "caddy", line: access({ status: 499 }) })).toBeNull();
    expect(parsePlatformLine({ source: "caddy", line: access({ status: 499, duration: 9 }) })?.level).toBe("warn");
  });

  it("keeps 5xx as error, slow as warn and 4xx as info", () => {
    expect(parsePlatformLine({ source: "caddy", line: access({ status: 503 }) })?.level).toBe("error");
    expect(parsePlatformLine({ source: "caddy", line: access({ duration: 2.5 }) })?.level).toBe("warn");
    expect(parsePlatformLine({ source: "caddy", line: access({ status: 404 }) })?.level).toBe("info");
  });

  it("joins the request group and masks query values", () => {
    const line = parsePlatformLine({
      source: "caddy",
      line: access({ status: 500, request_id: "rid-1", request: { method: "GET", host: "auth.example.com", uri: "/recovery?flow=f1&token=secret123" } }),
    })!;
    expect(line).toMatchObject({
      service_name: "caddy",
      request_id: "rid-1",
      context_kind: "request",
      context_id: "rid-1",
      message: "GET auth.example.com/recovery 500",
      ts: new Date(1796363000500),
    });
    expect(line.fields).toMatchObject({ path: "/recovery?flow=…&token=…", status: 500 });
    expect(JSON.stringify(line)).not.toContain("secret123");
  });

  it("reads Caddy runtime lines and Kratos's logrus JSON", () => {
    const caddy = parsePlatformLine({
      source: "caddy",
      line: JSON.stringify({ level: "warn", ts: 1796363000, logger: "tls", msg: "renewing certificate", identifier: "example.com" }),
    })!;
    expect(caddy).toMatchObject({ level: "warn", subsystem_name: "tls", message: "renewing certificate", fields: { identifier: "example.com" } });

    const kratos = parsePlatformLine({
      source: "kratos",
      line: JSON.stringify({
        level: "error",
        msg: "hook failed",
        time: "2026-12-01T10:00:00Z",
        audience: "application",
        service_name: "Ory Kratos",
        http_request: {
          headers: { "x-request-id": "rid-2", "user-agent": "x" },
          path: "/self-service/login",
          method: "POST",
          remote: "203.0.113.9:4000",
          query: "token=secret",
        },
      }),
    })!;
    expect(kratos).toMatchObject({ level: "error", request_id: "rid-2", context_id: "rid-2", ts: new Date("2026-12-01T10:00:00Z") });
    expect(kratos.fields).not.toHaveProperty("service_name");
    expect(kratos.fields).not.toHaveProperty("audience");
    expect(kratos.fields).toMatchObject({ http_request: { method: "POST", path: "/self-service/login" } });
    expect(JSON.stringify(kratos.fields)).not.toMatch(/203\.0\.113\.9|token=secret|user-agent/);
  });

  it("keeps a proxy error's request without the visitor's address or headers", () => {
    const proxyError = (error: string) =>
      parsePlatformLine({
        source: "caddy",
        line: JSON.stringify({
          level: "warn",
          logger: "http.handlers.reverse_proxy",
          msg: "aborting with incomplete response",
          error,
          upstream: "app-green:3001",
          request: {
            remote_ip: "203.0.113.9",
            client_ip: "203.0.113.9",
            method: "GET",
            host: "api.example.com",
            uri: "/orgs/x/change-events?token=secret",
            headers: { "Cf-Connecting-Ip": ["198.51.100.7"], "X-Kratos-Authenticated-Identity-Id": ["id-1"], Cookie: ["s=1"] },
          },
        }),
      });

    // The browser closed the stream: dropped, like a fast 499.
    expect(proxyError("reading: context canceled")).toBeNull();

    // The app went away mid-stream: kept, request slimmed.
    const line = proxyError("reading: unexpected EOF")!;
    expect(line).toMatchObject({ level: "warn", fields: { upstream: "app-green:3001", request: { method: "GET", host: "api.example.com", path: "/orgs/x/change-events?token=…" } } });
    expect(JSON.stringify(line.fields)).not.toMatch(/203\.0\.113\.9|198\.51|id-1|Cookie|secret/);
  });

  it("keeps Caddy's notes about plain-HTTP servers as info", () => {
    const line = parsePlatformLine({
      source: "caddy",
      line: JSON.stringify({ level: "warn", logger: "http", msg: "HTTP/2 skipped because it requires TLS", addr: ":80" }),
    })!;
    expect(line.level).toBe("info");
  });

  it("keeps anything else as text, honouring a logfmt level", () => {
    expect(parsePlatformLine({ source: "Kratos!", line: "time=x level=warning msg=hi" })).toMatchObject({
      service_name: "kratos",
      level: "warn",
      message: "time=x level=warning msg=hi",
    });
    expect(parsePlatformLine({ source: "caddy", line: "   " })).toBeNull();
  });
});

describe("maskQuery", () => {
  it("masks every value and keeps paths without a query", () => {
    expect(maskQuery("/a?b=1&c&d=")).toBe("/a?b=…&c=…&d=…");
    expect(maskQuery("/a")).toBe("/a");
  });
});

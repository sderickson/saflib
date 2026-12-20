import {
  type SafContext,
  safContextStorage,
  type SafReporters,
  createLogger,
  safReportersStorage,
  type Auth,
  defaultErrorReporter,
  getServiceName,
  verifyAssertion,
  AssertionError,
} from "@saflib/node";
import { randomUUID } from "node:crypto";
import type { Handler, Request } from "express";
import createError from "http-errors";
import { AuthenticatorAssuranceLevel, type Session } from "@ory/client";
import { typedEnv } from "@saflib/node";
import { resolveAuthFromIdentityId } from "../resolveAuthFromIdentityId.ts";
import { getAuthProvider } from "../authProvider.ts";
import { isInternalRequest } from "../markInternal.ts";

function defaultKratosBrowserUrl(): string {
  // TODO: use env var?
  return "http://kratos:4433";
}

/**
 * Kratos's browser session cookie: the default name, or a custom one ending
 * in `_session` (stacks that share a domain name theirs, e.g.
 * `myapp_dev_session`). Only a trigger for asking Kratos's whoami; a cookie
 * that isn't a session just gets a 401 and the request stays anonymous.
 */
const KRATOS_SESSION_COOKIE = /(?:^|;\s*)(?:ory_kratos_session|[A-Za-z0-9_-]+_session)=/;

async function resolveKratosAuth(
  cookie: string | undefined,
): Promise<Auth | undefined> {
  const baseUrl = defaultKratosBrowserUrl().replace(/\/$/, "");
  const headers: Record<string, string> = {};
  if (cookie) {
    headers.Cookie = cookie;
  }
  const res = await fetch(`${baseUrl}/sessions/whoami`, { headers });
  // Stale/missing session after Caddy forward_auth — treat as anonymous, not gateway failure.
  if (res.status === 401 || res.status === 403) {
    return undefined;
  }
  if (!res.ok) {
    throw createError(502, `Kratos session lookup failed: ${res.status}`);
  }
  const session = (await res.json()) as Session;
  if (!session.identity) {
    throw createError(500, "Kratos identity not found");
  }
  const traits = session.identity.traits as {
    email?: string;
    phone?: string;
  };
  const userEmail = traits.email;
  if (!userEmail) {
    throw createError(500, "Kratos identity missing email trait");
  }
  const userPhone =
    typeof traits.phone === "string" && traits.phone.trim()
      ? traits.phone
      : undefined;
  const verifiableAddresses = session.identity.verifiable_addresses ?? [];
  const emailVerified =
    verifiableAddresses.find((a) => a.via === "email")?.verified ?? false;
  const userId = session.identity.id;

  const adminRaw = process.env.ADMIN_EMAILS ?? "";
  const adminEmails = new Set(
    adminRaw
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean),
  );
  const isAdmin = adminEmails.has(userEmail) && emailVerified;

  const aal = session.authenticator_assurance_level;
  const mfaCompleted =
    aal === AuthenticatorAssuranceLevel.Aal2 ||
    aal === AuthenticatorAssuranceLevel.Aal3;

  return {
    userId,
    userEmail,
    userPhone,
    isAdmin,
    emailVerified,
    mfaCompleted,
  };
}

function resolveTestAuth(req: Request): Auth | undefined {
  const userId = req.headers["x-user-id"];
  const userEmail = req.headers["x-user-email"];
  const userIsAdmin = req.headers["x-user-is-admin"] === "true";
  const emailVerified = req.headers["x-user-email-verified"];
  const userPhone = req.headers["x-user-phone"];
  const mfaCompleted = req.headers["x-user-mfa-completed"] === "true";
  if (userId && userEmail) {
    return {
      userId: userId as string,
      userEmail: userEmail as string,
      userPhone:
        typeof userPhone === "string" && userPhone.trim()
          ? userPhone
          : undefined,
      isAdmin: userIsAdmin && emailVerified === "true",
      emailVerified: emailVerified === "true",
      mfaCompleted,
    };
  }
  return undefined;
}

function trimmedHeader(req: Request, name: string): string | undefined {
  const v = req.headers?.[name];
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function resolveClientIp(req: Request): string | undefined {
  const xff = trimmedHeader(req, "x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const ip = req.ip;
  if (typeof ip === "string" && ip.trim() !== "") {
    return ip.trim();
  }
  const socketAddr = req.socket?.remoteAddress;
  if (typeof socketAddr === "string" && socketAddr.trim() !== "") {
    return socketAddr.trim();
  }
  return undefined;
}

type AuthResolution = {
  auth?: Auth;
  /** From a verified identity assertion; overrides `x-request-id` when set. */
  requestId?: string;
  /** Lineage root from assertion claims; unset when absent. */
  originalRequestId?: string;
  /** Delivering job id from assertion claims; unset when absent. */
  jobId?: string;
};

function unauthorized(code: string, message: string): never {
  throw Object.assign(createError(401, message), { code });
}

async function resolveAssertionAuth(
  req: Request,
  token: string,
): Promise<AuthResolution> {
  let assertion;
  try {
    assertion = verifyAssertion(token);
  } catch (error) {
    if (error instanceof AssertionError) {
      unauthorized("assertion_invalid", "Invalid identity assertion");
    }
    throw error;
  }

  const operationId = req.openapi?.schema?.operationId;
  if (
    typeof operationId !== "string" ||
    assertion.targetOperationId !== operationId
  ) {
    unauthorized("assertion_invalid", "Invalid identity assertion");
  }

  const baseAuth = await resolveAuthFromIdentityId(assertion.userId);
  if (!baseAuth) {
    unauthorized(
      "auth_unresolvable",
      "Asserted identity could not be resolved",
    );
  }

  return {
    auth: {
      ...baseAuth,
      mfaCompleted: assertion.mfaCompleted === true,
    },
    requestId: assertion.requestId,
    originalRequestId: assertion.claims?.originalRequestId,
    jobId: assertion.claims?.jobId,
  };
}

async function resolveAuth(req: Request): Promise<AuthResolution> {
  // Order: assertion (internal only) → the product's auth provider, or
  // kratos header → test headers → anonymous.
  // The assertion header is never read on non-internal requests.
  if (isInternalRequest(req)) {
    const token = req.headers["x-saf-identity-assertion"];
    if (typeof token === "string" && token.length > 0) {
      // OpenAPI validator binds operationId; some apps run context middleware
      // both before and after the validator. Defer until operationId is known
      // so an earlier pass does not reject a valid assertion.
      if (req.openapi?.schema?.operationId) {
        return await resolveAssertionAuth(req, token);
      }
      return {};
    }
  }

  const testHeaders = typedEnv.NODE_ENV === "test" && typeof req.headers["x-user-id"] === "string";
  const provider = getAuthProvider();
  if (provider) {
    return {
      auth: testHeaders ? resolveTestAuth(req) : await provider.resolveSession(req),
    };
  }

  // Look the session up when Caddy's forward_auth stamped the identity
  // header, or when the request simply carries a Kratos session cookie (routes
  // that bypass forward_auth, e.g. /ops/*). Either way only Kratos's whoami
  // answer is trusted: the header and cookie are just triggers.
  const kratosId = req.headers["x-kratos-authenticated-identity-id"];
  const cookie =
    typeof req.headers.cookie === "string" ? req.headers.cookie : undefined;
  const stamped = typeof kratosId === "string" && kratosId.length > 0;
  const hasSessionCookie = cookie !== undefined && KRATOS_SESSION_COOKIE.test(cookie);
  if (stamped || (hasSessionCookie && !testHeaders)) {
    const auth = await resolveKratosAuth(cookie);
    if (auth) {
      return { auth };
    }
    // Session cookie no longer valid (logout, expiry, test teardown).
    return {};
  }
  if (typedEnv.NODE_ENV === "test") {
    return { auth: resolveTestAuth(req) };
  }
  // No Kratos identity header (e.g. Caddy whoami returned 401, or request bypassed edge auth): treat as anonymous.
  return {};
}

/**
 * Auth resolutions per request. Apps mount context middleware both globally
 * and per-operation (after the OpenAPI validator, to pick up operationId);
 * without this, each pass re-fetches the Kratos session.
 */
const authResolutionCache = new WeakMap<Request, Promise<AuthResolution>>();

function resolveAuthOnce(req: Request): Promise<AuthResolution> {
  const cached = authResolutionCache.get(req);
  if (cached) {
    return cached;
  }
  const resolution = resolveAuth(req);
  // Assertion auth defers until operationId is known; don't cache the
  // placeholder or the later pass would never verify the assertion.
  const assertionDeferred =
    isInternalRequest(req) &&
    typeof req.headers["x-saf-identity-assertion"] === "string" &&
    req.headers["x-saf-identity-assertion"].length > 0 &&
    !req.openapi?.schema?.operationId;
  if (!assertionDeferred) {
    authResolutionCache.set(req, resolution);
  }
  return resolution;
}

export const makeContextMiddleware = () => {
  const contextMiddleware: Handler = (req, _res, next) => {
    const operationName =
      req.openapi?.schema.operationId ??
      req.openapi?.openApiRoute ??
      "unknown-operation";

    resolveAuthOnce(req)
      .then((resolution) => {
        // Caddy stamps X-Request-ID; callers inside the network (e.g.
        // Alertmanager's webhook) skip it, so each of those gets its own id
        // rather than one shared placeholder that merges them in the logs.
        let reqId: string;
        if (resolution.requestId) {
          reqId = resolution.requestId;
        } else if (req.headers && req.headers["x-request-id"]) {
          reqId = req.headers["x-request-id"] as string;
        } else {
          reqId = randomUUID();
        }

        const hostHeader = req.headers?.host;
        const host =
          typeof hostHeader === "string" && hostHeader.trim() !== ""
            ? hostHeader.trim()
            : undefined;

        const origin = trimmedHeader(req, "origin");
        const userAgent = trimmedHeader(req, "user-agent");
        const acceptLanguage = trimmedHeader(req, "accept-language");
        const clientIp = resolveClientIp(req);

        const context: SafContext = {
          requestId: reqId,
          originalRequestId: resolution.originalRequestId,
          jobId: resolution.jobId,
          serviceName: getServiceName(),
          subsystemName: "http",
          operationName,
          auth: resolution.auth,
          host,
          origin,
          userAgent,
          clientIp,
          acceptLanguage,
        };

        const reporters: SafReporters = {
          log: createLogger(context),
          logError: defaultErrorReporter,
        };

        safContextStorage.run(context, () => {
          safReportersStorage.run(reporters, () => {
            next();
          });
        });
      })
      .catch(next);
  };
  return contextMiddleware;
};

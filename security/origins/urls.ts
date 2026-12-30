/**
 * Origin URL helpers for security Playwright suites.
 * @module @saflib/security/origins/urls
 */

import { publicHost } from "@saflib/env";

/** Protocol from `PROTOCOL` env (default `http`). */
export function getProtocol(): string {
  return process.env.PROTOCOL ?? "http";
}

/** Product domain from `DOMAIN` env (default `localhost`). */
export function getDomain(): string {
  return process.env.DOMAIN ?? "localhost";
}

/** The product's host, with the port it's published on if that isn't the default. */
function getHost(): string {
  return publicHost(getDomain());
}

/** API host origin, e.g. `http://api.example.docker.localhost`; an empty subdomain is the domain itself. */
export function apiOrigin(apiSubdomain = "api"): string {
  if (apiSubdomain === "") return `${getProtocol()}://${getHost()}`;
  return `${getProtocol()}://${apiSubdomain}.${getHost()}`;
}

/** SPA subdomain origin, e.g. `http://app.example.docker.localhost`. */
export function spaOrigin(subdomain: string): string {
  return `${getProtocol()}://${subdomain}.${getHost()}`;
}

/** App SPA origin (`app.{DOMAIN}`). */
export function appOrigin(): string {
  return spaOrigin("app");
}

/**
 * Deliberately not under the product domain — stays off the prod cookie/eTLD+1
 * surface for cross-origin probes (CORS, CSRF leakage, etc.).
 */
export function evilOrigin(): string {
  return `${getProtocol()}://${publicHost("evil.localhost")}`;
}

/** Kratos public UI origin (`kratos.{DOMAIN}`). */
export function kratosPublicOrigin(): string {
  return spaOrigin("kratos");
}

/** Apex/marketing URL on the product domain. */
export function apexUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getProtocol()}://${getHost()}${normalized}`;
}

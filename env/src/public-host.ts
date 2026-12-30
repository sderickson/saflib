import { typedEnv } from "../env.ts";

/**
 * The host, with its port if it has one, that browsers reach a deployment at:
 * `DOMAIN`, plus `PUBLIC_HTTP_PORT` when that isn't the protocol's default.
 * Use it for addresses. Cookies and host matching use `DOMAIN` alone.
 *
 * @param domain The domain to add the port to, `DOMAIN` unless given.
 */
export function publicHost(domain: string = typedEnv.DOMAIN): string {
  const port = typedEnv.PUBLIC_HTTP_PORT?.trim();
  if (!port || port === "80" || port === "443") return domain;
  return `${domain}:${port}`;
}

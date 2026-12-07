import { setApiSubdomain } from "#internal/client.ts";

/**
 * Point the ops hooks at the product's API host. Defaults to `api`
 * (`api.<domain>`); products whose API lives elsewhere (e.g. at
 * `hub.<domain>`) call this once at startup, before any page renders.
 */
export function configureOpsSdk(options: { apiSubdomain: string }) {
  setApiSubdomain(options.apiSubdomain);
}

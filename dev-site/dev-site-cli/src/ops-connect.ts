import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { loadSession, startSession, type OpsSessionDeps } from "@saflib/ops-http/ops-session";
import type { ProductEntry } from "./products.ts";

/** The longest an exchanged ops token can last. */
const TTL_SECONDS = 8 * 60 * 60;
/** A saved session with less than this left is renewed. */
const RENEW_WITHIN_MS = 60 * 60 * 1000;

/**
 * Where the dev site's ops sessions live. Apart from `ops-session`'s own
 * (`~/.cache/saf-ops`), which agents use and which can do more: this folder is
 * mounted into the container.
 */
export const opsConnectDir = (): string => path.join(homedir(), ".cache", "saf-dev-site", "ops");

/** How signing in to one product went. */
export interface ConnectResult {
  id: string;
  status: "connected" | "still-connected" | "failed";
  message?: string;
}

/**
 * Gets a read-only session on each product's ops API, for the dev site's
 * container to read: `<id>.json` for each, and `products.json` listing them
 * (without their 1Password references). A session that's good for another
 * hour is kept, so this usually asks 1Password once a day. One product
 * failing doesn't stop the rest.
 */
export async function connectProducts(
  deps: OpsSessionDeps,
  products: ProductEntry[],
): Promise<ConnectResult[]> {
  await mkdir(deps.sessionDir, { recursive: true, mode: 0o700 });
  await writeFile(
    path.join(deps.sessionDir, "products.json"),
    JSON.stringify({
      products: products.map(({ id, name, repo, api, admin }) => ({ id, name, repo, api, admin: admin ?? null })),
    }),
    { mode: 0o600 },
  );
  const results: ConnectResult[] = [];
  // In turn: 1Password asks once, then answers the rest.
  for (const product of products) {
    if (await isFresh(deps, product)) {
      results.push({ id: product.id, status: "still-connected" });
      continue;
    }
    try {
      await startSession(deps, {
        name: product.id,
        api: product.api,
        opRef: product.op_ref,
        ttlSeconds: TTL_SECONDS,
        scopes: ["ops:read"],
      });
      results.push({ id: product.id, status: "connected" });
    } catch (error) {
      results.push({
        id: product.id,
        status: "failed",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return results;
}

async function isFresh(deps: OpsSessionDeps, product: ProductEntry): Promise<boolean> {
  try {
    // loadSession deletes an expired one; a missing or unreadable one throws.
    const session = await loadSession(deps, product.id);
    return session.api === product.api && Date.parse(session.expires_at) - deps.now() > RENEW_WITHIN_MS;
  } catch {
    return false;
  }
}

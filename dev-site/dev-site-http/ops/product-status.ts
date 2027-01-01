import type { OpsProduct } from "@saflib/dev-site-spec";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { getFromProduct, ProductApiError, type ListedProduct } from "./product-api.ts";

type Digest = OpsResponseBody["getOpsDigest"][200]["digest"];
type Deploys = OpsResponseBody["listOpsDeploys"][200];

const TONE_ORDER = { bad: 0, warn: 1, ok: 2 } as const;

async function getJson<T>(opsDir: string, product: ListedProduct, path: string): Promise<T> {
  const { result, error } = await getFromProduct(opsDir, product, path);
  if (error) throw error;
  if (result.status === 401) throw new ProductApiError("signed-out", "The sign-in was refused. Run saf-dev-site up again.");
  if (result.status >= 500) throw new ProductApiError("unreachable", `HTTP ${result.status}`);
  if (result.status !== 200) throw new ProductApiError("error", `HTTP ${result.status}`);
  try {
    return (await result.json()) as T;
  } catch {
    throw new ProductApiError("error", "The answer wasn't JSON");
  }
}

/** A product's row, but for what only its repository can tell. */
type ProductStatus = Omit<OpsProduct, "saflib" | "target" | "last_deploy"> & { last_deploy: Omit<NonNullable<OpsProduct["last_deploy"]>, "compared"> | null };

function newestDeploy(deploys: Deploys | null): ProductStatus["last_deploy"] {
  // What's running can be newer than the list, which leaves out putting the same build out again.
  const boot = deploys?.current ?? deploys?.deploys?.[0];
  if (!boot) return null;
  return {
    at: boot.released_at ?? boot.started_at,
    commit: boot.release_commit_root ?? boot.commit_root ?? null,
  };
}

/** The commit of its repository a product runs; null when it won't say. */
export async function runningCommit(opsDir: string, product: ListedProduct): Promise<string | null> {
  const deploys = await getJson<Deploys>(opsDir, product, "/ops/deploys?limit=1").catch(() => null);
  // "-dirty" when the checkout it was deployed from had other changes too.
  return newestDeploy(deploys)?.commit?.replace(/-dirty$/, "") ?? null;
}

/** One product's row. Never fails: what went wrong becomes the row's `state` and `message`. */
export async function productStatus(opsDir: string, product: ListedProduct): Promise<ProductStatus> {
  const base = {
    id: product.id,
    name: product.name,
    repo: product.repo,
    api: product.api,
    admin: product.admin,
    checked_at: new Date().toISOString(),
  };
  try {
    const [{ digest }, deploys] = await Promise.all([
      getJson<{ digest: Digest }>(opsDir, product, "/ops/digest"),
      // Only the last column needs it.
      getJson<Deploys>(opsDir, product, "/ops/deploys?limit=1").catch(() => null),
    ]);
    if (!digest?.tiles || !digest.summary?.attention) {
      throw new ProductApiError("error", "Its ops API is too old for this table");
    }
    const { attention } = digest.summary;
    return {
      ...base,
      state: "ok",
      message: null,
      tone: attention.some((a) => a.tone === "bad") ? "bad" : attention.length > 0 ? "warn" : "ok",
      attention: attention.map(({ kind, key, summary, tone }) => ({ kind, key: key ?? kind, summary, tone })),
      tiles: digest.tiles,
      last_deploy: newestDeploy(deploys),
    };
  } catch (error) {
    if (!(error instanceof ProductApiError)) throw error;
    return {
      ...base,
      state: error.state,
      message: error.message,
      tone: error.state === "unreachable" ? "bad" : "warn",
      attention: [],
      tiles: [],
      last_deploy: null,
    };
  }
}

/** Worst first: down, then by severity and how much needs attention, then by name. */
export function worstFirst(a: ProductStatus, b: ProductStatus): number {
  return (
    Number(b.state === "unreachable") - Number(a.state === "unreachable") ||
    TONE_ORDER[a.tone] - TONE_ORDER[b.tone] ||
    b.attention.length - a.attention.length ||
    a.name.localeCompare(b.name)
  );
}

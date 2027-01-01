import { readFile } from "node:fs/promises";
import path from "node:path";

/** How long a product gets to answer. */
const TIMEOUT_MS = 10_000;

/** A product as `saf-dev-site up` lists it in the ops folder's `products.json`. */
export interface ListedProduct {
  id: string;
  name: string;
  repo: string;
  api: string;
  admin: string | null;
}

/** Why a product's ops API gave no usable answer. */
export class ProductApiError extends Error {
  readonly state: "signed-out" | "unreachable" | "error";
  constructor(state: "signed-out" | "unreachable" | "error", message: string) {
    super(message);
    this.state = state;
  }
}

/** The products in the ops folder; null when this dev site has none (it wasn't started with `saf-dev-site up`). */
export async function readListedProducts(opsDir: string | undefined): Promise<ListedProduct[] | null> {
  if (!opsDir) return null;
  try {
    const text = await readFile(path.join(opsDir, "products.json"), "utf8");
    return (JSON.parse(text) as { products: ListedProduct[] }).products;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/**
 * GETs a path on a product's ops API with its saved session, read on each
 * call so a renewed one is picked up without a restart. The token only goes
 * to the API it was issued for, and redirects aren't followed. Returns the
 * response whatever its status, or an error when there's no session or no
 * answer.
 */
export async function getFromProduct(
  opsDir: string,
  product: ListedProduct,
  pathAndQuery: string,
): Promise<{ result: Response; error?: undefined } | { result?: undefined; error: ProductApiError }> {
  const signedOut = (why: string) => ({
    error: new ProductApiError("signed-out", `${why}. Run saf-dev-site up again.`),
  });
  let session: { api: string; token: string; expires_at: string };
  try {
    session = JSON.parse(await readFile(path.join(opsDir, `${product.id}.json`), "utf8"));
  } catch {
    return signedOut("Not signed in");
  }
  if (session.api !== product.api) return signedOut("Signed in to a different address");
  if (Date.parse(session.expires_at) <= Date.now()) return signedOut("The sign-in expired");
  try {
    const result = await fetch(`${product.api}${pathAndQuery}`, {
      headers: { authorization: `Bearer ${session.token}`, accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return { result };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return {
      error: new ProductApiError(
        "unreachable",
        timedOut ? `No answer in ${TIMEOUT_MS / 1000} seconds` : "Couldn't connect",
      ),
    };
  }
}

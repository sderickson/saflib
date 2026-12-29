import { readFileSync } from "node:fs";

/** The products file `saf-dev-site up` looks for in the folder it's run from. */
export const PRODUCTS_FILE = "saf-products.json";

/** One entry of the products file: a deployed product with an ops API. */
export interface ProductEntry {
  /** Lowercase letters, digits and dashes; used in the dev site's URLs. */
  id: string;
  name: string;
  /** The repository's folder, relative to the products file. */
  repo: string;
  /** The ops API's origin, e.g. `https://api.example.com`. */
  api: string;
  /** The live admin site, if it has one. */
  admin?: string;
  /** 1Password reference (`op://…`) to an ops token with `ops:exchange`. */
  op_ref: string;
}

const isHttpUrl = (value: string) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

/** Parses and checks a products file's text; throws naming the entry and field that's wrong. */
export function parseProducts(text: string): ProductEntry[] {
  const parsed = JSON.parse(text) as { products?: unknown };
  if (!Array.isArray(parsed?.products)) {
    throw new Error('Expected {"products": [...]}');
  }
  const seen = new Set<string>();
  return parsed.products.map((raw: unknown, index) => {
    const entry = (raw ?? {}) as Record<string, unknown>;
    const where = `products[${index}]${typeof entry.id === "string" ? ` (${entry.id})` : ""}`;
    const text = (field: string): string => {
      const value = entry[field];
      if (typeof value !== "string" || !value) throw new Error(`${where}: "${field}" is required`);
      return value;
    };
    const url = (field: string): string => {
      const value = text(field);
      if (!isHttpUrl(value)) throw new Error(`${where}: "${field}" must be an http(s) URL`);
      return value.replace(/\/+$/, "");
    };
    const id = text("id");
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
      throw new Error(`${where}: "id" must be lowercase letters, digits and dashes`);
    }
    if (id === "products") throw new Error(`${where}: "products" is reserved; pick another id`);
    if (seen.has(id)) throw new Error(`${where}: "id" is used twice`);
    seen.add(id);
    const op_ref = text("op_ref");
    if (!op_ref.startsWith("op://")) {
      throw new Error(`${where}: "op_ref" must be a 1Password reference (op://…), not the token itself`);
    }
    return {
      id,
      name: text("name"),
      repo: text("repo"),
      api: url("api"),
      ...(entry.admin === undefined ? {} : { admin: url("admin") }),
      op_ref,
    };
  });
}

/** Reads a products file; throws with its path when it's missing or wrong. */
export function readProducts(file: string): ProductEntry[] {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    throw new Error(
      `No products file at ${file}. Run this from the folder your repositories are in, with a ${PRODUCTS_FILE} there (see the dev-site-cli docs), or pass --products.`,
    );
  }
  try {
    return parseProducts(text);
  } catch (error) {
    throw new Error(`${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

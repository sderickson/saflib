import path from "node:path";
import type { RunnerSettings } from "@saflib/dev-site-runner/lib/runner-main";
import type { ProductEntry } from "./products.ts";

type JobTarget = RunnerSettings["targets"][number];

/**
 * The repositories the products file names, each once with the products in
 * it. One is called by its folder's name, which is also its id where that
 * works in a URL.
 */
export function productRepos(products: ProductEntry[], productsFile: string): JobTarget[] {
  const repos = new Map<string, JobTarget>();
  for (const { id, name, repo } of products) {
    const folder = path.resolve(path.dirname(productsFile), repo);
    const target = repos.get(folder) ?? { id: slug(path.basename(folder)), name: path.basename(folder), repo: folder, products: [] };
    target.products.push({ id, name });
    repos.set(folder, target);
  }
  const ids = new Set(["saflib", "triage"]);
  for (const { id, repo } of repos.values()) {
    if (!id || ids.has(id)) throw new Error(`${repo}: another repository's folder has the same name, or it can't be used in an address. Rename the folder.`);
    ids.add(id);
  }
  return [...repos.values()];
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

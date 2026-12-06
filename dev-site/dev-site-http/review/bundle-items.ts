/**
 * The review items a bundle's commits changed, across packages.
 */
import type { ReviewItem } from "@saflib/review/branch/types";

/**
 * Every item, in any package, that one of `commits` changed, each once: a
 * doc shared by a feature's packages (`dev-site/docs/` for the `dev-site-*`
 * packages) is an item in each of them, under one id.
 */
export function bundleItems(packages: Iterable<{ items: ReviewItem[] }>, commits: string[]): ReviewItem[] {
  const wanted = new Set(commits);
  const byId = new Map<string, ReviewItem>();
  for (const p of packages) {
    for (const i of p.items) if (!byId.has(i.id) && i.commits?.some((h) => wanted.has(h))) byId.set(i.id, i);
  }
  return [...byId.values()];
}

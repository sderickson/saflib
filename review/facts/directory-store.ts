/**
 * A `BlobFactStore` in a directory, one JSON file per blob, for command-line
 * runs without the dev site's database (e.g. `node_modules/.cache/saf-review`).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { BlobFact, BlobFactStore } from "./blob-facts.ts";

export function createDirectoryFactStore(dir: string): BlobFactStore {
  mkdirSync(dir, { recursive: true });
  const file = (hash: string) => join(dir, `${hash}.json`);
  return {
    async getByHashes(hashes) {
      const out: BlobFact[] = [];
      for (const hash of hashes) {
        try {
          const raw = JSON.parse(readFileSync(file(hash), "utf-8")) as BlobFact & { computed_at: string };
          out.push({ ...raw, computed_at: new Date(raw.computed_at) });
        } catch {
          // Not cached yet.
        }
      }
      return out;
    },
    async upsertMany(facts) {
      for (const f of facts) writeFileSync(file(f.blob_hash), JSON.stringify(f));
    },
  };
}

import type { DbKey } from "@saflib/drizzle";
import { getByHashes } from "@saflib/dev-site-db/queries/blob-facts/get-by-hashes";
import { upsertMany } from "@saflib/dev-site-db/queries/blob-facts/upsert-many";
import type { BlobFactStore } from "@saflib/review/facts/blob-facts";

/** The dev site's database as a fact store (one per database, so the in-process memo is shared). */
const storesByDb = new Map<DbKey, BlobFactStore>();
export function dbFactStore(dbKey: DbKey): BlobFactStore {
  let store = storesByDb.get(dbKey);
  if (!store) {
    store = {
      getByHashes: async (hashes) => (await getByHashes(dbKey, hashes)).result!,
      upsertMany: async (facts) => {
        await upsertMany(dbKey, facts);
      },
    };
    storesByDb.set(dbKey, store);
  }
  return store;
}

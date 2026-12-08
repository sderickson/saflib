import type { ObjectStore } from "@saflib/object-store";
import { TestObjectStore } from "@saflib/object-store";
import { S3ObjectStore, type S3ObjectStoreOptions } from "./S3ObjectStore.ts";

/**
 * When NODE_ENV=test we substitute TestObjectStore and cache by bucket and
 * prefix, so multiple contexts with the same config share one in-memory store.
 */
const testStoreCache = new Map<string, TestObjectStore>();

/**
 * Creates an S3-backed {@link ObjectStore} (AWS S3, DigitalOcean Spaces, or
 * another S3-compatible service; see `S3_ENDPOINT`). When NODE_ENV is "test",
 * returns a cached {@link TestObjectStore} instead.
 */
export function createS3ObjectStore(options: S3ObjectStoreOptions): ObjectStore {
  if (process.env.NODE_ENV === "test") {
    const key = `s3:${options.bucketName}/${options.keyPrefix ?? ""}`;
    let store = testStoreCache.get(key);
    if (!store) {
      store = new TestObjectStore();
      testStoreCache.set(key, store);
    }
    return store;
  }
  return new S3ObjectStore(options);
}

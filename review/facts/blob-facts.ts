/**
 * Parse results per git blob ("facts": exports, imports, tests, tables), and a
 * cache for them. A blob hash always names the same bytes, so facts never go
 * stale; they're only reused for the current analyzer version.
 */
import { type GitCommandError } from "@saflib/git/errors/git-command-error";
import { readBlobs } from "@saflib/git/objects/read-blob";
import { ANALYZER_VERSION, buildFileSpecialty, countSourceLines, type FileSpecialty } from "@saflib/imports";
import type { ReturnsError } from "@saflib/utils";

export { ANALYZER_VERSION };

/** Path-agnostic parse results for one git blob. */
export interface BlobFact {
  blob_hash: string;
  analyzer_version: string;
  line_count: number;
  specialty: FileSpecialty;
  computed_at: Date;
}

/**
 * Where facts are kept between runs: the dev site uses its database, the CLI
 * a cache directory (see `createDirectoryFactStore`).
 */
export interface BlobFactStore {
  getByHashes(hashes: string[]): Promise<BlobFact[]>;
  upsertMany(facts: BlobFact[]): Promise<void>;
}

export interface EnsureBlobFactsOptions {
  /** Called as missing blobs are parsed (`done` of `total`). */
  onParsed?: (done: number, total: number) => void;
  /** Progress lines (parsing counts and timing). */
  log?: (message: string) => void;
}

/** Parse one blob's source into its facts. */
export function parseBlobFact(blob_hash: string, source: string): BlobFact {
  return {
    blob_hash,
    analyzer_version: ANALYZER_VERSION,
    line_count: countSourceLines(source),
    specialty: buildFileSpecialty(source),
    computed_at: new Date(),
  };
}

/**
 * Facts already read this process, per store: every request touches most of
 * the tree, so this saves re-reading thousands of rows.
 */
const MAX_CACHED_FACTS = 50_000;
const memo = new WeakMap<BlobFactStore, Map<string, BlobFact>>();

function remember(cached: Map<string, BlobFact>, fact: BlobFact): void {
  if (cached.size >= MAX_CACHED_FACTS) cached.clear();
  cached.set(fact.blob_hash, fact);
}

/** Facts for the given blobs (current analyzer version), parsing and storing the missing ones. */
export async function ensureBlobFacts(
  store: BlobFactStore,
  repo_root: string,
  blobHashes: string[],
  options: EnsureBlobFactsOptions = {},
): Promise<ReturnsError<Map<string, BlobFact>, GitCommandError>> {
  const unique = [...new Set(blobHashes)];
  let cached = memo.get(store);
  if (!cached) memo.set(store, (cached = new Map()));
  const byHash = new Map<string, BlobFact>();
  const uncached: string[] = [];
  for (const hash of unique) {
    const hit = cached.get(hash);
    if (hit) byHash.set(hash, hit);
    else uncached.push(hash);
  }
  if (uncached.length > 0) {
    for (const row of await store.getByHashes(uncached)) {
      if (row.analyzer_version === ANALYZER_VERSION) {
        byHash.set(row.blob_hash, row);
        remember(cached, row);
      }
    }
  }

  const missing = unique.filter((h) => !byHash.has(h));
  if (missing.length === 0) return { result: byHash };

  options.log?.(`Parsing ${missing.length} new blob(s) (${unique.length - missing.length} cached of ${unique.length})`);
  const started = Date.now();
  const blobs = readBlobs(repo_root, missing);
  if (blobs.error) return { error: blobs.error };

  const parsed: BlobFact[] = [];
  const progressEvery = Math.max(25, Math.ceil(missing.length / 10));
  for (let i = 0; i < missing.length; i++) {
    const hash = missing[i]!;
    const source = blobs.result.get(hash);
    if (source === undefined) continue;
    parsed.push(parseBlobFact(hash, source));
    if ((i + 1) % progressEvery === 0 || i + 1 === missing.length) {
      options.log?.(`Parsed blobs ${i + 1}/${missing.length}`);
      options.onParsed?.(i + 1, missing.length);
    }
  }
  if (parsed.length > 0) {
    await store.upsertMany(parsed);
    for (const row of parsed) {
      byHash.set(row.blob_hash, row);
      remember(cached, row);
    }
  }
  options.log?.(`Blob facts ready: ${parsed.length} parsed in ${Date.now() - started}ms`);
  return { result: byHash };
}

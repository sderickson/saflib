/**
 * A package's public surface: the symbols other packages can import through
 * its `package.json` entry points, found by following re-exports from each
 * entry file. Pure: works from the per-file facts the scan already stores.
 */

export interface SurfaceFileFacts {
  /** Declared exports (re-export pointers excluded by the caller or here). */
  exports: Array<{ name: string; signature: string | null }>;
  reExports?: Array<{
    specifier: string;
    names: Array<{ exported: string; local: string }> | null;
    namespace?: string;
  }>;
}

export interface PublicSymbol {
  /** Names consumers import it by (aliases included). */
  public_names: string[];
  /** Entry point keys that expose it (`.`, `./queries/*`). */
  entry_points: string[];
}

export interface PublicSurface {
  /** `${file_path}\0${declared name}` → how it's exposed. */
  symbols: Map<string, PublicSymbol>;
  /** Entry key → repo-relative entry file. Pattern keys keep their `*`. */
  entries: Array<{ key: string; file_path: string }>;
  /** Re-exports of other packages from an entry (`export * from "@saflib/x"`). */
  external: Array<{ entry: string; specifier: string }>;
}

const SOURCE_EXTS = [".ts", ".tsx", ".vue", ".js", ".mjs"];

function join(dir: string, rel: string): string {
  const parts = (dir ? `${dir}/${rel}` : rel).split("/");
  const out: string[] = [];
  for (const p of parts) {
    if (p === "" || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return out.join("/");
}

function dirname(path: string): string {
  const i = path.lastIndexOf("/");
  return i < 0 ? "" : path.slice(0, i);
}

/** The file an export condition points at: `import`, then `default`, then `types`, then any string. */
function pickTarget(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  for (const k of ["import", "default", "types", "require"]) {
    const t = pickTarget(v[k]);
    if (t) return t;
  }
  for (const inner of Object.values(v)) {
    const t = pickTarget(inner);
    if (t) return t;
  }
  return null;
}

/** Whether an import subpath matches an `exports` key (`./internal/*` matches `./internal/x`). */
function subpathMatches(key: string, subpath: string): boolean {
  if (!key.includes("*")) return key === subpath;
  const [pre, post] = key.split("*") as [string, string];
  return subpath.startsWith(pre) && subpath.endsWith(post) && subpath.length > pre.length + post.length;
}

/**
 * Entry files from `exports` (wildcards expanded against the package's files), else `main`, else `index.ts`.
 * A `null` target excludes the subpaths its key matches, as in Node (`"./internal/*": null`).
 */
export function packageEntries(
  directory: string,
  json: { exports?: unknown; main?: unknown },
  files: ReadonlySet<string>,
): Array<{ key: string; file_path: string; subpath?: string }> {
  const out: Array<{ key: string; file_path: string; subpath?: string }> = [];
  const exp = json.exports;
  const pairs: Array<[string, unknown]> =
    typeof exp === "string"
      ? [[".", exp]]
      : exp && typeof exp === "object"
        ? Object.keys(exp).some((k) => k.startsWith("."))
          ? Object.entries(exp as Record<string, unknown>)
          : [[".", exp]]
        : [];
  const excluded = pairs.filter(([, value]) => value === null).map(([key]) => key);
  const isExcluded = (subpath: string) => excluded.some((key) => subpathMatches(key, subpath));
  for (const [key, value] of pairs) {
    const target = pickTarget(value);
    if (!target) continue;
    if (target.includes("*")) {
      const [pre, post] = join(directory, target).split("*") as [string, string];
      for (const f of files) {
        if (f.startsWith(pre) && f.endsWith(post ?? "") && f.length > pre.length + (post ?? "").length) {
          // The concrete import subpath this file answers (`./queries/x` for `./queries/*`).
          const subpath = key.replace("*", f.slice(pre.length, f.length - (post ?? "").length));
          if (!isExcluded(subpath)) out.push({ key, file_path: f, subpath });
        }
      }
      continue;
    }
    const file = join(directory, target);
    if (files.has(file) && !isExcluded(key)) out.push({ key, file_path: file });
  }
  if (pairs.length === 0) {
    const main = typeof json.main === "string" ? join(directory, json.main) : null;
    const fallback = main && files.has(main) ? main : join(directory, "index.ts");
    if (files.has(fallback)) out.push({ key: ".", file_path: fallback });
  }
  return out;
}

/** Resolve a relative specifier to a file in the package (`.js` written for `.ts`, `/index.ts`). */
export function resolveRelative(from: string, specifier: string, files: ReadonlySet<string>): string | null {
  if (!specifier.startsWith(".")) return null;
  const base = join(dirname(from), specifier);
  const candidates = [base];
  if (/\.(m?js|jsx)$/.test(base)) candidates.push(base.replace(/\.(m?js|jsx)$/, ".ts"), base.replace(/\.(m?js|jsx)$/, ".tsx"));
  for (const ext of SOURCE_EXTS) candidates.push(base + ext);
  for (const ext of SOURCE_EXTS) candidates.push(`${base}/index${ext}`);
  return candidates.find((c) => files.has(c)) ?? null;
}

/** Names a file re-exports as pointers (`export { x } from`), which aren't declarations. */
export function reExportedNames(facts: SurfaceFileFacts): Set<string> {
  const names = new Set<string>();
  for (const r of facts.reExports ?? []) {
    if (r.namespace) names.add(r.namespace);
    for (const n of r.names ?? []) names.add(n.exported);
  }
  return names;
}

export function resolvePublicSurface(
  directory: string,
  json: { exports?: unknown; main?: unknown },
  files: ReadonlySet<string>,
  factsFor: (file: string) => SurfaceFileFacts | undefined,
): PublicSurface {
  const symbols = new Map<string, PublicSymbol>();
  const external: PublicSurface["external"] = [];
  const entries = packageEntries(directory, json, files);

  const expose = (file: string, name: string, publicName: string, entry: string) => {
    const key = `${file}\0${name}`;
    const sym = symbols.get(key) ?? { public_names: [], entry_points: [] };
    if (!sym.public_names.includes(publicName)) sym.public_names.push(publicName);
    if (!sym.entry_points.includes(entry)) sym.entry_points.push(entry);
    symbols.set(key, sym);
  };

  /** Where `name` exported from `file` is declared, following re-exports. */
  const resolveName = (file: string, name: string, seen: Set<string>): { file: string; name: string } | null => {
    const visitKey = `${file}\0${name}`;
    if (seen.has(visitKey)) return null;
    seen.add(visitKey);
    const facts = factsFor(file);
    if (!facts) return null;
    const pointers = reExportedNames(facts);
    if (!pointers.has(name) && facts.exports.some((e) => e.name === name)) return { file, name };
    for (const r of facts.reExports ?? []) {
      const target = resolveRelative(file, r.specifier, files);
      if (!target) continue;
      if (r.names) {
        const hit = r.names.find((n) => n.exported === name);
        if (hit) return resolveName(target, hit.local, seen);
      } else if (!r.namespace) {
        const found = resolveName(target, name, seen);
        if (found) return found;
      }
    }
    return null;
  };

  /** Expose everything `file` exports under `entry`. */
  const exposeAll = (file: string, entry: string, seen: Set<string>) => {
    if (seen.has(file)) return;
    seen.add(file);
    const facts = factsFor(file);
    if (!facts) return;
    const pointers = reExportedNames(facts);
    for (const e of facts.exports) {
      if (!pointers.has(e.name)) expose(file, e.name, e.name, entry);
    }
    for (const r of facts.reExports ?? []) {
      const target = resolveRelative(file, r.specifier, files);
      if (!target) {
        external.push({ entry, specifier: r.specifier });
        continue;
      }
      if (r.names) {
        for (const n of r.names) {
          const origin = resolveName(target, n.local, new Set());
          if (origin) expose(origin.file, origin.name, n.exported, entry);
        }
      } else {
        // `export *` and `export * as ns` both make the target's exports reachable.
        exposeAll(target, entry, seen);
      }
    }
  };

  for (const e of entries) exposeAll(e.file_path, e.key, new Set());
  return { symbols, entries, external };
}

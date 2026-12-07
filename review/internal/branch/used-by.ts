/**
 * Where changed code is used: follow imports backwards from a symbol's file
 * to the places people meet it (pages, API handlers, jobs, CLI commands),
 * and whether anything in the template (`base/`) reaches it. Pure: works from
 * the per-file facts and package manifests at head.
 *
 * The first hop matches the imported name; later hops are file to file (a
 * file that imports a user of the symbol counts as using it), so this
 * over-approximates a little, which is fine for "what does this touch".
 */
import type { FileSpecialty } from "@saflib/imports";
import { isTestSourcePath } from "#packages/classify.ts";
import { packageEntries, resolvePublicSurface, resolveRelative } from "./public-surface.ts";

export interface UsageEntry {
  kind: "page" | "route" | "job" | "cli";
  label: string;
  file_path: string;
}

export interface Usage {
  entries: UsageEntry[];
  /** Some file under the template (`base/`) reaches it. */
  in_base: boolean;
  /** Files that use it, directly or not. */
  files: number;
  /** Non-test files in other packages that import it directly. */
  external: number;
}

export interface UsagePackage {
  package_name: string;
  directory: string;
  json: Record<string, unknown>;
  bins: string[];
}

const MAX_ENTRIES = 8;

function baseName(p: string): string {
  return p.slice(p.lastIndexOf("/") + 1);
}

/** What kind of entry point a file is, if any. */
function entryKind(file: string, cliFiles: Set<string>): UsageEntry["kind"] | null {
  if (cliFiles.has(file)) return "cli";
  const name = baseName(file);
  if (/Page\.vue$|Async\.vue$/.test(name)) return "page";
  if (/(^|\/)(jobs?|cron)\//.test(file) && !name.endsWith(".vue")) return "job";
  if (/(^|\/)(routes|handlers)\//.test(file) && /\.ts$/.test(name)) return "route";
  return null;
}

/** Each CLI file's command name, from its package's `bin` (a string `bin` is named for the package). */
function binNames(packages: UsagePackage[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const p of packages) {
    const bin = p.json.bin;
    const named: Array<[string, unknown]> =
      typeof bin === "string" ? [[p.package_name.replace(/^@[^/]+\//, ""), bin]] : bin && typeof bin === "object" ? Object.entries(bin) : [];
    for (const [name, target] of named) {
      if (typeof target !== "string") continue;
      const rel = target.replace(/^\.\//, "");
      out.set(p.directory ? `${p.directory}/${rel}` : rel, name);
    }
  }
  return out;
}

function labelFor(file: string, kind: UsageEntry["kind"], pkg: string | undefined, command?: string): string {
  const name = baseName(file).replace(/\.(vue|ts)$/, "");
  const where = pkg ? pkg.replace(/^@[^/]+\//, "") : "";
  if (kind === "page") return `${where}: ${name.replace(/(Page|Async)$/, "")} page`;
  if (kind === "cli") return `${where}: ${command ?? name} command`;
  const tail = file.split("/").slice(-2).join("/").replace(/\.ts$/, "");
  return `${where}: ${tail}`;
}

export interface UsageIndex {
  usageOf(file: string, name: string): Usage;
}

export function buildUsageIndex(packages: UsagePackage[], facts: Map<string, FileSpecialty>): UsageIndex {
  const files = new Set(facts.keys());
  const byName = new Map(packages.map((p) => [p.package_name, p]));
  const sorted = [...packages].sort((a, b) => b.directory.length - a.directory.length);
  const owner = (file: string) => sorted.find((p) => p.directory === "" || file.startsWith(`${p.directory}/`));
  const cliFiles = new Set(packages.flatMap((p) => p.bins));
  const commands = binNames(packages);

  // Public surface per package: (entry key, public name) → declaring file and name.
  interface Exposed {
    /** `${entry key}\0${public name}` → declaring file and name. */
    byEntry: Map<string, { file: string; name: string }>;
    /** `${declaring file}\0${name}` for public symbols. */
    byFile: Set<string>;
    entries: Array<{ key: string; file_path: string; subpath?: string }>;
  }
  const surfaceCache = new Map<string, Exposed>();
  const exposedBy = (pkg: UsagePackage): Exposed => {
    let m = surfaceCache.get(pkg.package_name);
    if (m) return m;
    const pkgFiles = new Set([...files].filter((f) => pkg.directory === "" || f.startsWith(`${pkg.directory}/`)));
    const surface = resolvePublicSurface(pkg.directory, pkg.json, pkgFiles, (f) => facts.get(f));
    m = { byEntry: new Map(), byFile: new Set(surface.symbols.keys()), entries: packageEntries(pkg.directory, pkg.json, pkgFiles) };
    for (const [key, sym] of surface.symbols) {
      const [file, name] = key.split("\0") as [string, string];
      for (const entry of sym.entry_points) for (const pub of sym.public_names) m.byEntry.set(`${entry}\0${pub}`, { file, name });
    }
    surfaceCache.set(pkg.package_name, m);
    return m;
  };

  /** Edges: declaring file → importers, with the names they import. */
  const importers = new Map<string, Array<{ file: string; names: Set<string> }>>();
  const addEdge = (target: string, from: string, names: Iterable<string>) => {
    const list = importers.get(target) ?? [];
    let e = list.find((x) => x.file === from);
    if (!e) list.push((e = { file: from, names: new Set() }));
    for (const n of names) e.names.add(n);
    importers.set(target, list);
  };

  for (const [file, f] of facts) {
    if (isTestSourcePath(file, baseName(file))) continue;
    for (const imp of f.imports) {
      const names = imp.names.length ? imp.names : ["*"];
      if (imp.specifier.startsWith(".")) {
        const target = resolveRelative(file, imp.specifier, files);
        if (target) addEdge(target, file, names);
        continue;
      }
      const m = /^((?:@[^/]+\/)?[^/]+)(?:\/(.+))?$/.exec(imp.specifier);
      const pkg = m ? byName.get(m[1]!) : undefined;
      if (!pkg) continue;
      const entry = m![2] ? `./${m![2]}` : ".";
      const exposed = exposedBy(pkg);
      // A wildcard export (`./queries/*`) answers this subpath with one file.
      const wildcard = exposed.entries.find((e) => e.subpath === entry);
      for (const n of names) {
        if (wildcard) {
          if (n === "*") {
            for (const k of exposed.byFile) {
              if (k.startsWith(`${wildcard.file_path}\0`)) addEdge(wildcard.file_path, file, [k.split("\0")[1]!]);
            }
          } else {
            addEdge(wildcard.file_path, file, [n]);
          }
          continue;
        }
        if (n === "*") {
          // Namespace import: every symbol behind that entry.
          for (const [k, origin] of exposed.byEntry) if (k.startsWith(`${entry}\0`)) addEdge(origin.file, file, [origin.name]);
          continue;
        }
        const origin = exposed.byEntry.get(`${entry}\0${n}`) ?? [...exposed.byEntry].find(([k]) => k.endsWith(`\0${n}`))?.[1];
        if (origin) addEdge(origin.file, file, [origin.name]);
      }
    }
  }

  // An Async wrapper loads its page with a dynamic import(), which the facts
  // don't record; SAF pages pair `XAsync.vue` with `XPage.vue` in one folder.
  // Names usually match (`BackupsAsync`/`BackupsPage`); otherwise a folder's
  // only Async wrapper loads its page (`AuditLogsAsync`/`AuditLogPage`).
  const asyncByDir = new Map<string, string[]>();
  for (const file of files) {
    const m = /^(.*\/)?[^/]+Async\.vue$/.exec(file);
    if (m) asyncByDir.set(m[1] ?? "", [...(asyncByDir.get(m[1] ?? "") ?? []), file]);
  }
  for (const file of files) {
    const m = /^(.*\/)?([^/]+)Page\.vue$/.exec(file);
    if (!m) continue;
    const dir = m[1] ?? "";
    const named = `${dir}${m[2]}Async.vue`;
    const wrappers = asyncByDir.get(dir) ?? [];
    const wrapper = files.has(named) ? named : wrappers.length === 1 ? wrappers[0] : undefined;
    if (wrapper) addEdge(file, wrapper, ["default"]);
  }

  const cache = new Map<string, Usage>();
  return {
    usageOf(file, name) {
      const key = `${file}\0${name}`;
      const hit = cache.get(key);
      if (hit) return hit;
      const seen = new Set<string>();
      const queue: string[] = [];
      const home = owner(file)?.package_name;
      let external = 0;
      for (const e of importers.get(file) ?? []) {
        if (!(e.names.has(name) || e.names.has("*"))) continue;
        queue.push(e.file);
        if (owner(e.file)?.package_name !== home) external += 1;
      }
      // Pages and handlers in the same file as the symbol count too.
      const selfKind = entryKind(file, cliFiles);
      const entries: UsageEntry[] = selfKind ? [{ kind: selfKind, label: labelFor(file, selfKind, owner(file)?.package_name, commands.get(file)), file_path: file }] : [];
      let inBase = file.startsWith("base/");
      while (queue.length) {
        const f = queue.shift()!;
        if (seen.has(f)) continue;
        seen.add(f);
        if (f.startsWith("base/")) inBase = true;
        const kind = entryKind(f, cliFiles);
        if (kind && entries.length < MAX_ENTRIES) entries.push({ kind, label: labelFor(f, kind, owner(f)?.package_name, commands.get(f)), file_path: f });
        for (const e of importers.get(f) ?? []) if (!seen.has(e.file)) queue.push(e.file);
      }
      const usage = { entries, in_base: inBase, files: seen.size, external };
      cache.set(key, usage);
      return usage;
    },
  };
}

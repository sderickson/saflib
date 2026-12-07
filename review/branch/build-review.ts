/**
 * Build the branch review between a base (its fork point with head) and a
 * head commit. Packages whose files are byte-identical at both commits are
 * skipped before any parsing; the rest are assembled from cached blob facts.
 * Results are cached per (base, head, analyzer version).
 */
import { diffNumstat } from "@saflib/git/commits/diff-numstat";
import { mergeBase } from "@saflib/git/commits/merge-base";
import { type GitCommandError } from "@saflib/git/errors/git-command-error";
import { type GitTreeEntry } from "@saflib/git/objects/list-tree";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import type { FileSpecialty } from "@saflib/imports";
import type { ReturnsError } from "@saflib/utils";
import { ANALYZER_VERSION, ensureBlobFacts, type BlobFactStore } from "#facts/blob-facts.ts";
import { EXCLUDE_DIRS, isSourcePath } from "#packages/classify.ts";
import { listTreeCached, readBlobsCached } from "#git/git-cache.ts";
import { buildPackageGraph, productRootsInTree } from "#packages/package-graph.ts";
import { loadPackageManifests, type PackageManifest } from "#packages/package-manifests.ts";
import { attachCommits, listBranchCommits } from "#internal/branch/commits.ts";
import { detectMoves, diffPackage } from "#internal/branch/diff.ts";
import { buildSide, fingerprint, type Candidate } from "#internal/branch/side.ts";
import { buildUsageIndex } from "#internal/branch/used-by.ts";
import { linkRelated } from "#internal/branch/related.ts";

/** Package kinds nothing imports by design (apps, test packages): no unused-export findings. */
const UNUSED_EXEMPT_KINDS = new Set(["app", "http-app", "spa", "test", "other"]);
import { applyDocFindings } from "#internal/branch/doc-findings.ts";
import type {
  BranchReview,
  BranchReviewPackage,
  ReviewChangeCounts,
  ReviewFile,
  ReviewItem,
  ReviewPackage,
} from "./types.ts";

export interface BuildReviewOptions {
  repo_root: string;
  product_root?: string;
}

export interface BuiltReview {
  review: BranchReview;
  packages: Map<string, BranchReviewPackage>;
}

const MAX_CACHED = 6;
const cache = new Map<string, Promise<ReturnsError<BuiltReview, GitCommandError>>>();

function trimSlashes(p: string): string {
  return p.replace(/^\/+|\/+$/g, "");
}

/**
 * The review of `headRef` against its fork point with `baseRef`
 * (default `main`), cached per commit pair.
 */
export async function getBranchReview(
  /** Where parsed file facts are cached (the dev site's database, or a directory). */
  store: BlobFactStore,
  options: BuildReviewOptions,
  baseRef = "main",
  headRef = "HEAD",
): Promise<ReturnsError<BuiltReview, GitCommandError>> {
  const head = resolveRef(options.repo_root, headRef);
  if (head.error) return { error: head.error };
  const fork = mergeBase(options.repo_root, baseRef, head.result);
  if (fork.error) return { error: fork.error };
  const key = `${fork.result}:${head.result}:${ANALYZER_VERSION}:${options.product_root ?? ""}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const built = buildBranchReview(store, options, { ref: baseRef, hash: fork.result }, { ref: headRef, hash: head.result });
  cache.set(key, built);
  while (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value!);
  const result = await built;
  if (result.error) cache.delete(key);
  return result;
}

interface PackageFiles {
  manifest: PackageManifest;
  files: Map<string, string>;
}

/** Files of each package at a commit (longest directory wins), excluding generated dirs. */
function filesByPackage(tree: readonly GitTreeEntry[], manifests: PackageManifest[], productRoot: string): Map<string, PackageFiles> {
  const inScope = manifests.filter(
    (m) => !productRoot || m.directory === productRoot || m.directory.startsWith(`${productRoot}/`),
  );
  const roots = [...inScope].sort((a, b) => b.directory.length - a.directory.length);
  const out = new Map<string, PackageFiles>();
  for (const m of inScope) out.set(m.package_name, { manifest: m, files: new Map() });
  for (const e of tree) {
    if (e.path.split("/").some((p) => EXCLUDE_DIRS.has(p))) continue;
    const owner = roots.find((r) => r.directory === "" || e.path.startsWith(`${r.directory}/`));
    if (owner) out.get(owner.package_name)!.files.set(e.path, e.blobHash);
  }
  return out;
}

function contentHash(files: Map<string, string>): string {
  return fingerprint([...files].sort(([a], [b]) => a.localeCompare(b)).map(([p, h]) => `${p}:${h}`));
}

const SECTION_KEYS = {
  interface: "interface",
  "data-model": "data_model",
  docs: "docs",
  internals: "internals",
  behaviors: "behaviors",
  dependencies: "dependencies",
} as const;

function emptyCounts(): ReviewChangeCounts {
  return { added: 0, changed: 0, removed: 0, moved: 0 };
}

export async function buildBranchReview(
  /** Where parsed file facts are cached (the dev site's database, or a directory). */
  store: BlobFactStore,
  options: BuildReviewOptions,
  base: { ref: string; hash: string },
  head: { ref: string; hash: string },
): Promise<ReturnsError<BuiltReview, GitCommandError>> {
  const started = Date.now();
  const { repo_root } = options;
  const productRoot = trimSlashes(options.product_root ?? "");

  const trees = [listTreeCached(repo_root, base.hash), listTreeCached(repo_root, head.hash)];
  for (const t of trees) if (t.error) return { error: t.error };
  const manifests = [loadPackageManifests(repo_root, base.hash), loadPackageManifests(repo_root, head.hash)];
  for (const m of manifests) if (m.error) return { error: m.error };
  const beforePkgs = filesByPackage(trees[0]!.result!, manifests[0]!.result!, productRoot);
  const afterPkgs = filesByPackage(trees[1]!.result!, manifests[1]!.result!, productRoot);

  // Skip packages whose files are identical at both commits.
  const changed = [...new Set([...beforePkgs.keys(), ...afterPkgs.keys()])].filter((name) => {
    const b = beforePkgs.get(name);
    const a = afterPkgs.get(name);
    return !b || !a || contentHash(b.files) !== contentHash(a.files);
  });

  // Facts for the changed packages' source files, both commits, in one batch.
  const sourceOf = (p: PackageFiles | undefined) =>
    p ? [...p.files].filter(([path]) => isSourcePath(path)) : [];
  const allSources = changed.flatMap((n) => [...sourceOf(beforePkgs.get(n)), ...sourceOf(afterPkgs.get(n))]);
  const facts = await ensureBlobFacts(store, repo_root, allSources.map(([, h]) => h));
  if (facts.error) return { error: facts.error };

  const readTexts = (files: Map<string, string>) => (paths: string[]) => {
    const hashes = paths.map((p) => files.get(p)).filter((h): h is string => !!h);
    const blobs = readBlobsCached(repo_root, hashes);
    const out = new Map<string, string>();
    if (blobs.error) return out;
    for (const p of paths) {
      const text = blobs.result.get(files.get(p) ?? "");
      if (text !== undefined) out.set(p, text);
    }
    return out;
  };
  const candidatesFor = (p: PackageFiles | undefined): Candidate[] => {
    if (!p) return [];
    const specialties = new Map<string, FileSpecialty>();
    for (const [path, hash] of sourceOf(p)) {
      const f = facts.result.get(hash);
      if (f) specialties.set(path, f.specialty);
    }
    return buildSide({
      package_name: p.manifest.package_name,
      directory: p.manifest.directory,
      json: p.manifest.json as Record<string, unknown>,
      files: p.files,
      facts: specialties,
      readTexts: readTexts(p.files),
    });
  };

  const itemsByPackage = new Map<string, ReviewItem[]>();
  const headDocsByPackage = new Map<string, Candidate[]>();
  for (const name of changed) {
    const after = candidatesFor(afterPkgs.get(name));
    headDocsByPackage.set(name, after.filter((c) => c.kind === "doc"));
    itemsByPackage.set(name, diffPackage(name, candidatesFor(beforePkgs.get(name)), after));
  }
  detectMoves([...itemsByPackage.values()].flat());
  // Feature docs (`ops/docs/` for `ops/ops-http`): shared by the feature's
  // packages, outside any one of them.
  const headTree = trees[1]!.result!;
  const changedPaths = new Set<string>();
  const baseTree = new Map(trees[0]!.result!.map((e) => [e.path, e.blobHash]));
  for (const e of headTree) if (baseTree.get(e.path) !== e.blobHash) changedPaths.add(e.path);
  const featureDocsCache = new Map<string, Candidate[]>();
  const featureDocs = (dir: string): Candidate[] => {
    // Every enclosing folder's docs/ (the feature's, and e.g. base/product/docs for template packages).
    const ancestors: string[] = [];
    for (let d = dir; d.includes("/"); ) {
      d = d.slice(0, d.lastIndexOf("/"));
      ancestors.push(d);
    }
    if (!ancestors.length) return [];
    const key = ancestors.join("|");
    const hit = featureDocsCache.get(key);
    if (hit) return hit;
    const entries = headTree.filter((e) =>
      ancestors.some((a) => e.path.startsWith(`${a}/docs/`) && !e.path.startsWith(`${a}/docs/ref/`)) && /\.md$/.test(e.path),
    );
    const blobs = readBlobsCached(repo_root, entries.map((e) => e.blobHash));
    const docs: Candidate[] = entries.map((e) => ({
      kind: "doc",
      section: "docs",
      name: e.path,
      primary: e.path,
      fallback: e.path,
      side: { file_path: e.path, line: null, end_line: null, title: e.path, body: blobs.error ? "" : (blobs.result.get(e.blobHash) ?? ""), doc: null, kind: null, entry_points: [], fingerprint: "" },
    }));
    featureDocsCache.set(key, docs);
    return docs;
  };
  // Changed shared doc pages, as items (shown in each package's Docs section).
  const baseBlobs = new Map(trees[0]!.result!.map((e) => [e.path, e.blobHash]));
  const sharedItemCache = new Map<string, ReviewItem>();
  const sharedDocItem = (doc: Candidate, packageName: string): ReviewItem => {
    const path = doc.side.file_path!;
    let template = sharedItemCache.get(path);
    if (!template) {
      const oldHash = baseBlobs.get(path);
      const old = oldHash ? readBlobsCached(repo_root, [oldHash]) : undefined;
      const oldText = old && !old.error ? old.result.get(oldHash!) : undefined;
      template = {
        id: `doc:shared:${path}`,
        kind: "doc",
        section: "docs",
        package_name: "",
        name: path,
        change: oldText === undefined ? "added" : "changed",
        changed: oldText === undefined ? [] : ["contract"],
        before: oldText === undefined ? null : { ...doc.side, body: oldText },
        after: doc.side,
      };
      sharedItemCache.set(path, template);
    }
    return { ...template, package_name: packageName };
  };
  const sharedByPackage = new Map<string, Candidate[]>();
  for (const [name, items] of itemsByPackage) {
    const dir = (afterPkgs.get(name) ?? beforePkgs.get(name))!.manifest.directory;
    const shared = featureDocs(dir);
    sharedByPackage.set(name, shared);
    for (const d of shared) if (changedPaths.has(d.side.file_path!)) items.push(sharedDocItem(d, name));
  }

  // Which branch commits changed each item (doc findings compare their order).
  const branchCommits = listBranchCommits(repo_root, base.hash, head.hash);
  if (branchCommits.error) return { error: branchCommits.error };
  attachCommits([...itemsByPackage.values()].flat(), branchCommits.result);
  const commitOrder = new Map(branchCommits.result.map((c, i) => [c.hash, i]));
  const commitSubject = new Map(branchCommits.result.map((c) => [c.hash, c.subject]));

  const docFindingsByPackage = new Map<string, string[]>();
  for (const [name, items] of itemsByPackage) {
    const shared = sharedByPackage.get(name) ?? [];
    docFindingsByPackage.set(
      name,
      applyDocFindings(items, headDocsByPackage.get(name) ?? [], {
        shared: { docs: shared, changed: new Set(shared.map((d) => d.side.file_path!).filter((p) => changedPaths.has(p))) },
        commitOrder,
        commitSubject,
        isNewPackage: !beforePkgs.has(name),
        isRemoved: !afterPkgs.has(name),
        isTemplate: (() => {
          const d = (afterPkgs.get(name) ?? beforePkgs.get(name))!.manifest.directory;
          return d === "base" || d.startsWith("base/");
        })(),
        isSpec: ["spec", "objects"].includes((afterPkgs.get(name) ?? beforePkgs.get(name))!.manifest.kind),
      }),
    );
  }

  // Layer rules at head, for new dependency edges and per-package counts.
  const graph = buildPackageGraph(manifests[1]!.result!, {
    hash: head.hash,
    product_root: productRoot,
    productRoots: productRootsInTree(trees[1]!.result!.map((e) => e.path)),
  });
  const violations = new Map<string, string>();
  for (const e of graph.edges) if (e.violation) violations.set(`${e.from}→${e.to}`, e.violation.message);
  for (const items of itemsByPackage.values()) {
    for (const it of items) {
      if (it.kind !== "dependency" || it.change === "removed") continue;
      const v = violations.get(`${it.package_name}→${it.name}`);
      if (v) it.violation = v;
    }
  }

  // Packages base depends on, directly or through others (runtime dependencies).
  const headManifests = manifests[1]!.result!;
  const manifestByName = new Map(headManifests.map((m) => [m.package_name, m]));
  const baseDeps = new Set<string>();
  const stack = headManifests.filter((m) => m.directory === "base" || m.directory.startsWith("base/")).map((m) => m.package_name);
  while (stack.length) {
    const n = stack.pop()!;
    for (const d of Object.keys(manifestByName.get(n)?.json.dependencies ?? {})) {
      if (manifestByName.has(d) && !baseDeps.has(d)) {
        baseDeps.add(d);
        stack.push(d);
      }
    }
  }
  const inBaseDir = (dir: string) => dir === "base" || dir.startsWith("base/");
  // "Used by base" only means something where the template is in this tree
  // (saflib); a product's tree has saflib as a submodule, so nothing would be.
  const hasTemplate = headManifests.some((m) => inBaseDir(m.directory));

  // Files and lines, from one numstat.
  const numstat = diffNumstat(repo_root, base.hash, head.hash);
  if (numstat.error) return { error: numstat.error };
  const ownerOf = (path: string, pkgs: Map<string, PackageFiles>) => {
    for (const [name, p] of pkgs) if (p.files.has(path)) return name;
    return undefined;
  };
  const headPaths = new Set(trees[1]!.result!.map((e) => e.path));
  const filesByPkg = new Map<string, ReviewFile[]>();
  for (const n of numstat.result) {
    const inHead = headPaths.has(n.path);
    const owner = ownerOf(n.path, afterPkgs) ?? ownerOf(n.oldPath ?? n.path, beforePkgs);
    if (!owner) continue;
    const status: ReviewFile["status"] = n.oldPath
      ? "renamed"
      : !inHead
        ? "removed"
        : beforePkgs.get(owner)?.files.has(n.path)
          ? "modified"
          : "added";
    const list = filesByPkg.get(owner) ?? [];
    list.push({
      path: n.path,
      ...(n.oldPath ? { old_path: n.oldPath } : {}),
      status,
      added_lines: n.added,
      removed_lines: n.removed,
      ...(isGenerated(n.path) ? { generated: true } : {}),
    });
    filesByPkg.set(owner, list);
  }

  const packages = new Map<string, BranchReviewPackage>();
  for (const name of changed) {
    const b = beforePkgs.get(name);
    const a = afterPkgs.get(name);
    const m = (a ?? b)!.manifest;
    const items = itemsByPackage.get(name) ?? [];
    const files = (filesByPkg.get(name) ?? []).sort((x, y) => x.path.localeCompare(y.path));
    const countsBySection = {
      interface: emptyCounts(),
      data_model: emptyCounts(),
      docs: emptyCounts(),
      internals: emptyCounts(),
      behaviors: emptyCounts(),
      dependencies: emptyCounts(),
    };
    for (const it of items) {
      // The Docs count is the package's own written docs; shared feature docs
      // and the generated reference show in the package view, uncounted.
      if (it.kind === "doc" && (it.id.startsWith("doc:shared:") || (it.after ?? it.before)?.kind === "generated")) continue;
      // A component's props count as part of the component.
      if (it.parent && ["prop", "emit", "model", "slot"].includes((it.after ?? it.before)?.kind ?? "")) continue;
      countsBySection[SECTION_KEYS[it.section]][it.change] += 1;
    }
    const description = (m.json as { description?: unknown }).description;
    const row: ReviewPackage = {
      package_name: name,
      directory: m.directory,
      kind: m.kind,
      description: typeof description === "string" ? description : null,
      change: !b ? "added" : !a ? "removed" : "changed",
      counts: countsBySection,
      files: {
        changed: files.length,
        added_lines: files.reduce((s, f) => s + (f.generated ? 0 : (f.added_lines ?? 0)), 0),
        removed_lines: files.reduce((s, f) => s + (f.generated ? 0 : (f.removed_lines ?? 0)), 0),
      },
      violations: graph.edges.filter((e) => e.from === name && e.violation).length,
      used_by_base: !hasTemplate || inBaseDir(m.directory) || !a ? null : baseDeps.has(name),
      doc_findings: docFindingsByPackage.get(name) ?? [],
      symbol_doc_findings: items.filter((i) => i.doc_findings?.length).length,
    };
    packages.set(name, { package: row, items: sortItems(items), files });
  }

  const allItems = [...itemsByPackage.values()].flat();

  // Where changed exports are used, from every source file at head (facts are cached).
  const headSources = trees[1]!.result!.filter((e) => isSourcePath(e.path) && !e.path.split("/").some((p) => EXCLUDE_DIRS.has(p)));
  const headFacts = await ensureBlobFacts(store, repo_root, headSources.map((e) => e.blobHash));
  if (headFacts.error) return { error: headFacts.error };
  const specialties = new Map<string, FileSpecialty>();
  for (const e of headSources) {
    const f = headFacts.result.get(e.blobHash);
    if (f) specialties.set(e.path, f.specialty);
  }
  const usage = buildUsageIndex(
    [...afterPkgs.values()].map((p) => {
      const bin = (p.manifest.json as { bin?: unknown }).bin;
      const targets = typeof bin === "string" ? [bin] : bin && typeof bin === "object" ? Object.values(bin as Record<string, string>) : [];
      return {
        package_name: p.manifest.package_name,
        directory: p.manifest.directory,
        json: p.manifest.json as Record<string, unknown>,
        bins: targets.filter((t): t is string => typeof t === "string").map((t) => (p.manifest.directory ? `${p.manifest.directory}/${t.replace(/^\.\//, "")}` : t)),
      };
    }),
    specialties,
  );
  for (const it of allItems) {
    if (it.kind !== "export" || !it.after?.file_path || it.after.kind === "table") continue;
    // A component's props are used wherever the component is; they get no flags of their own.
    if (["prop", "emit", "model", "slot"].includes(it.after.kind ?? "")) continue;
    const name = it.id.slice(it.id.lastIndexOf(":") + 1);
    const pkgDir = afterPkgs.get(it.package_name)?.manifest.directory ?? "";
    it.used_by = { ...usage.usageOf(it.after.file_path, name), package_used_by_base: hasTemplate && (inBaseDir(pkgDir) || baseDeps.has(it.package_name)), unused_outside: false };
  }
  // Types are used through inference, rarely imported by name: one counts as
  // used by base when another export from its file is.
  const fileInBase = new Set(allItems.filter((i) => i.used_by?.in_base).map((i) => i.after!.file_path));
  for (const it of allItems) {
    if (it.used_by && !it.used_by.in_base && (it.after?.kind === "type" || it.after?.kind === "interface") && fileInBase.has(it.after.file_path)) {
      it.used_by.in_base = true;
    }
  }
  // Exports only their own package uses: candidates to stop exporting. Types
  // count as used when another export from their file is (inference again).
  const fileUsedOutside = new Set(allItems.filter((i) => (i.used_by?.external ?? 0) > 0).map((i) => i.after!.file_path));
  for (const it of allItems) {
    if (!it.used_by || it.section !== "interface" || it.used_by.external > 0) continue;
    if ((it.after?.kind === "type" || it.after?.kind === "interface") && fileUsedOutside.has(it.after.file_path)) continue;
    const m = afterPkgs.get(it.package_name)?.manifest;
    if (!m || UNUSED_EXEMPT_KINDS.has(m.kind ?? "")) continue;
    // No longer exported at head (made internal), or part of a component (its props).
    const entries = it.after?.entry_points ?? [];
    if (!entries.length || ["prop", "emit", "model", "slot"].includes(it.after?.kind ?? "")) continue;
    if (entries.every((e) => /test|fixture|workflow|vitest|eslint|tsconfig|playwright/i.test(e))) continue;
    // Fakes (`*.fake.ts`, `*.fakes.ts`) are for other packages' tests, which don't count as uses.
    if (/\.fakes?\.tsx?$/.test(it.after?.file_path ?? "")) continue;
    it.used_by.unused_outside = true;
  }
  // Tests and docs about one symbol show inside it.
  for (const items of itemsByPackage.values()) linkRelated(items);
  const rows = [...packages.values()].map((p) => p.package);
  const review: BranchReview = {
    base,
    head,
    analyzer_version: ANALYZER_VERSION,
    built_ms: Date.now() - started,
    commits: branchCommits.result.map((c) => ({ hash: c.hash, subject: c.subject, authored_at: c.authored_at, files: c.files.length })),
    packages: rows.sort((x, y) => size(y) - size(x) || x.package_name.localeCompare(y.package_name)),
    distribution: {
      packages_added: rows.filter((r) => r.change === "added").map((r) => r.package_name).sort(),
      packages_removed: rows.filter((r) => r.change === "removed").map((r) => r.package_name).sort(),
      moves: allItems.filter((it) => it.change === "moved" && it.moved_from),
      dependencies: allItems.filter((it) => it.kind === "dependency" && it.change !== "changed"),
    },
  };
  return { result: { review, packages } };
}

/** Generated output checked in alongside source (typedoc reference pages). */
function isGenerated(path: string): boolean {
  return /(^|\/)docs\/ref\//.test(path);
}

function size(p: ReviewPackage): number {
  return p.files.added_lines + p.files.removed_lines;
}

const CHANGE_ORDER = { added: 0, changed: 1, moved: 2, removed: 3 } as const;

function sortItems(items: ReviewItem[]): ReviewItem[] {
  return items.sort(
    (a, b) =>
      CHANGE_ORDER[a.change] - CHANGE_ORDER[b.change] ||
      (a.after?.file_path ?? a.before?.file_path ?? "").localeCompare(b.after?.file_path ?? b.before?.file_path ?? "") ||
      (a.after?.line ?? a.before?.line ?? 0) - (b.after?.line ?? b.before?.line ?? 0),
  );
}

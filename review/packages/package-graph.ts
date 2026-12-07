/**
 * The product's package graph at a commit: packages (kind, feature) and the
 * runtime dependencies between them, with layer-rule violations flagged by the
 * same rules `saf-imports boundaries` enforces.
 */
import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "@saflib/git/errors/git-command-error";
import {
  checkLayerEdge,
  featureInProduct,
  type LayerPackage,
} from "@saflib/imports/layers";
import {
  loadPackageManifests,
  type PackageManifest,
} from "./package-manifests.ts";
import { listTreeCached } from "#git/git-cache.ts";

export interface PackageGraphNode {
  package_name: string;
  /** Directory relative to the product root. */
  directory: string;
  kind: string;
  feature: string;
  core: boolean;
  /** package.json `description`, when set. */
  description?: string;
}

export interface PackageGraphEdge {
  from: string;
  to: string;
  violation?: { rule: string; message: string };
}

export interface PackageGraph {
  hash: string;
  product_root: string;
  packages: PackageGraphNode[];
  edges: PackageGraphEdge[];
}

function descriptionOf(m: PackageManifest): { description?: string } {
  const d = (m.json as { description?: unknown }).description;
  return typeof d === "string" && d.trim() ? { description: d.trim() } : {};
}

function trimSlashes(p: string): string {
  return p.replace(/^\/+|\/+$/g, "");
}

/**
 * Product roots in a tree, the way `saf-imports boundaries` finds them: a
 * directory with a `service/` folder of packages (not itself a package).
 */
export function productRootsInTree(paths: Iterable<string>): string[] {
  const withService = new Set<string>();
  const servicePackages = new Set<string>();
  for (const p of paths) {
    const m = /^(?:(.*)\/)?service\/(.+)$/.exec(p);
    if (!m) continue;
    const dir = m[1] ?? "";
    if (m[2] === "package.json") servicePackages.add(dir);
    else withService.add(dir);
  }
  return [...withService].filter((d) => !servicePackages.has(d)).sort((a, b) => b.length - a.length);
}

/** A package's product root: the nearest enclosing one (not the package's own directory). */
export function productRootOf(directory: string, roots: string[]): string | undefined {
  return roots.find((r) => r !== directory && (r === "" || directory.startsWith(`${r}/`)));
}

/** Build the graph from manifests already loaded for `hash`. */
export function buildPackageGraph(
  manifests: PackageManifest[],
  options: {
    hash: string;
    product_root: string;
    /** Product roots in the tree (see productRootsInTree): layer rules apply within each. Default: `product_root` alone. */
    productRoots?: string[];
  },
): PackageGraph {
  const root = trimSlashes(options.product_root);
  const inProduct = manifests.filter(
    (m) =>
      m.directory !== root &&
      (root === "" ? m.directory !== "" : m.directory.startsWith(`${root}/`)),
  );
  const packages: PackageGraphNode[] = inProduct
    .map((m) => {
      const directory = root ? m.directory.slice(root.length + 1) : m.directory;
      const saf = m.json.saf as
        { kind?: unknown; feature?: unknown } | undefined;
      return {
        package_name: m.package_name,
        directory,
        kind: m.kind,
        ...featureInProduct(directory, saf?.feature),
        ...descriptionOf(m),
      };
    })
    .sort((a, b) => a.directory.localeCompare(b.directory));

  const byName = new Map(packages.map((p) => [p.package_name, p]));
  const manifestByName = new Map(inProduct.map((m) => [m.package_name, m]));
  const roots = options.productRoots;
  // Layer rules only apply between packages of the same product (framework
  // packages outside any product aren't layered), as in `saf-imports boundaries`.
  const layerPackage = (p: PackageGraphNode): LayerPackage => {
    if (!roots) return { name: p.package_name, kind: p.kind, feature: p.feature, core: p.core, productRoot: root || "." };
    const m = manifestByName.get(p.package_name)!;
    const productRoot = productRootOf(m.directory, roots);
    const saf = m.json.saf as { feature?: unknown } | undefined;
    const placed = productRoot === undefined ? { feature: p.feature, core: false } : featureInProduct(productRoot ? m.directory.slice(productRoot.length + 1) : m.directory, saf?.feature);
    return { name: p.package_name, kind: p.kind, ...placed, ...(productRoot !== undefined ? { productRoot: productRoot || "." } : {}) };
  };

  const edges: PackageGraphEdge[] = [];
  for (const m of inProduct) {
    const from = byName.get(m.package_name)!;
    for (const dep of Object.keys(m.json.dependencies ?? {}).sort()) {
      const to = byName.get(dep);
      if (!to || to.package_name === from.package_name) continue;
      const found = checkLayerEdge(
        layerPackage(from),
        layerPackage(to),
        undefined,
      );
      edges.push({
        from: from.package_name,
        to: to.package_name,
        ...(found
          ? { violation: { rule: found.rule, message: found.message } }
          : {}),
      });
    }
  }
  return { hash: options.hash, product_root: root, packages, edges };
}

export function loadPackageGraph(
  repo_root: string,
  hash: string,
  product_root: string,
): ReturnsError<PackageGraph, GitCommandError> {
  const manifests = loadPackageManifests(repo_root, hash);
  if (manifests.error) return { error: manifests.error };
  const tree = listTreeCached(repo_root, hash);
  if (tree.error) return { error: tree.error };
  return {
    result: buildPackageGraph(manifests.result, { hash, product_root, productRoots: productRootsInTree(tree.result.map((e) => e.path)) }),
  };
}

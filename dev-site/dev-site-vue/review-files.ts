/**
 * A bundle's files for the review's file list: each file with the review
 * items in it and a line of facts about them, by path (generated output
 * last), and the key a "reviewed" mark is kept under.
 */
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import type { ReviewItem } from "./review-format.ts";

export type BundleFile = DevSiteResponseBody["getReviewBundleItems"][200]["files"][number];
export type BundleRoute = DevSiteResponseBody["getReviewBundleItems"][200]["routes"][number];

/** One file in a bundle's list. */
export interface FileEntry {
  file: BundleFile;
  /** The bundle's review items in this file. */
  items: ReviewItem[];
  /** E.g. `["exports +1 ~2", "tests +3"]`. */
  facts: string[];
  /** Generated output (reference docs, built specs). */
  generated: boolean;
}

const KIND_LABELS: Record<ReviewItem["kind"], string> = {
  export: "exports",
  cli: "commands",
  route: "routes",
  schema: "schemas",
  table: "tables",
  column: "columns",
  migration: "migrations",
  test: "tests",
  dependency: "dependencies",
  doc: "docs",
};
const CHANGE_MARKS: Array<[ReviewItem["change"], string]> = [
  ["added", "+"],
  ["changed", "~"],
  ["removed", "−"],
  ["moved", "→"],
];

/** Output a tool writes: reference docs, built specs, declaration files. */
export function isGenerated(path: string): boolean {
  return /(^|\/)(docs\/ref|dist)\//.test(path) || path.endsWith(".d.ts");
}

/** What the items in a file amount to, per kind: `exports +1 ~2`. */
export function fileFacts(items: ReviewItem[]): string[] {
  const byKind = new Map<string, Map<string, number>>();
  for (const i of items) {
    const label = KIND_LABELS[i.kind] ?? i.kind;
    const counts = byKind.get(label) ?? new Map<string, number>();
    counts.set(i.change, (counts.get(i.change) ?? 0) + 1);
    byKind.set(label, counts);
  }
  return [...byKind].map(
    ([label, counts]) =>
      `${label} ${CHANGE_MARKS.filter(([c]) => counts.get(c))
        .map(([c, mark]) => `${mark}${counts.get(c)}`)
        .join(" ")}`,
  );
}

/**
 * The bundle's files with their items attached: by package, then by path
 * (so a test sits beside its source), generated output last. An item in a file the list doesn't have (it moved there) gets an
 * entry of its own.
 */
export function bundleFileEntries(files: BundleFile[], items: ReviewItem[]): FileEntry[] {
  const byPath = new Map<string, ReviewItem[]>();
  for (const i of items) {
    const p = i.after?.file_path ?? i.before?.file_path;
    if (!p) continue;
    byPath.set(p, [...(byPath.get(p) ?? []), i]);
  }
  const all = [...files];
  for (const [p, list] of byPath) {
    if (!all.some((f) => f.path === p)) {
      const dir = files.find((f) => f.package_name === list[0]!.package_name)?.package_directory ?? null;
      all.push({ path: p, status: "modified", added_lines: 0, removed_lines: 0, head_blob: null, package_name: list[0]!.package_name, package_directory: dir, package_kind: files.find((f) => f.package_name === list[0]!.package_name)?.package_kind ?? null });
    }
  }
  return all
    .map((file) => {
      const list = byPath.get(file.path) ?? [];
      return { file, items: list, facts: fileFacts(list), generated: isGenerated(file.path) };
    })
    .sort(
      (a, b) =>
        (a.file.package_name ?? "~").localeCompare(b.file.package_name ?? "~") ||
        Number(a.generated) - Number(b.generated) ||
        a.file.path.localeCompare(b.file.path),
    );
}

/** One package's files in a bundle's list. */
export interface PackageGroup {
  /** The package's name, or null for files in no package. */
  name: string | null;
  /** Its directory, repo-relative ("" for the root package); null for files in no package. */
  directory: string | null;
  entries: FileEntry[];
}

/** Entries grouped by package, keeping their order (as {@link bundleFileEntries} sorts them). */
export function packageGroups(entries: FileEntry[]): PackageGroup[] {
  const groups: PackageGroup[] = [];
  for (const e of entries) {
    const last = groups[groups.length - 1];
    if (last && last.name === e.file.package_name) last.entries.push(e);
    else groups.push({ name: e.file.package_name, directory: e.file.package_directory, entries: [e] });
  }
  return groups;
}

/** A file's path within its package (repo-relative when it's in none). */
export function packageRelativePath(file: BundleFile): string {
  const dir = file.package_directory;
  return dir && file.path.startsWith(`${dir}/`) ? file.path.slice(dir.length + 1) : file.path;
}

/** Where a file's "reviewed" mark is kept: per repo, branch, bundle and path. */
export function reviewMarkKey(repo: string | null, branch: string, bundle: string, path: string): string {
  return `saf-review:${repo ?? "."}:${branch}:${bundle}:${path}`;
}

/** What a mark records: the file's content at head, so it lapses when the file changes. */
export function reviewMarkValue(file: BundleFile): string {
  return file.head_blob ?? "removed";
}

/** A test in a file's spec (see the bundle file's `tests`). */
export type BundleFileTest = NonNullable<BundleFile["tests"]>[number];

/** A `describe` (with children) or a test (with `test`) in a file's spec tree. */
export interface TestTreeNode {
  label: string;
  children: TestTreeNode[];
  test?: BundleFileTest;
}

/**
 * A test file's spec as a tree: tests nested under their `describe`
 * titles, in the order they first appear (so tests the branch removed join
 * the suite they were in).
 */
export function testTree(tests: BundleFileTest[]): TestTreeNode[] {
  const root: TestTreeNode = { label: "", children: [] };
  for (const t of tests) {
    const parts = t.name.split(" > ");
    let node = root;
    for (const suite of parts.slice(0, -1)) {
      let next = node.children.find((c) => !c.test && c.label === suite);
      if (!next) {
        next = { label: suite, children: [] };
        node.children.push(next);
      }
      node = next;
    }
    node.children.push({ label: parts[parts.length - 1]!, children: [], test: t });
  }
  return root.children;
}

/**
 * Generated reference docs (`docs/ref`): hidden from the review. They're
 * for readers outside the code; everything in them is in the review's own
 * entries (each symbol's doc and contract, each route's spec). Written docs
 * still show.
 */
export function isHiddenReference(file: BundleFile): boolean {
  return /(^|\/)docs\/ref\//.test(file.path);
}

/** A route's files, in its order (spec, handler, tests, request), with any other routes declared in the same files. */
export interface RouteGroup {
  routes: BundleRoute[];
  entries: FileEntry[];
}

/**
 * Splits a bundle's entries into its routes (each with the entries that make
 * it up, in the route's order) and the rest, which keep their order. Routes
 * that share a file (`GET` and `PUT` in one spec file and handler) share a
 * card.
 */
export function routeGroups(entries: FileEntry[], routes: BundleRoute[]): { routes: RouteGroup[]; rest: FileEntry[] } {
  const byPath = new Map(entries.map((e) => [e.file.path, e]));
  const groupOf = new Map<string, RouteGroup>();
  const groups: RouteGroup[] = [];
  for (const route of routes) {
    const paths = route.files.filter((p) => byPath.has(p));
    if (!paths.length) continue;
    const shared = paths.map((p) => groupOf.get(p)).find((g) => !!g);
    const group = shared ?? { routes: [], entries: [] };
    if (!shared) groups.push(group);
    group.routes.push(route);
    for (const p of paths) {
      if (groupOf.has(p)) continue;
      groupOf.set(p, group);
      group.entries.push(byPath.get(p)!);
    }
  }
  return { routes: groups, rest: entries.filter((e) => !groupOf.has(e.file.path)) };
}

/** What a file is to its route: `spec`, `handler`, `tests`, `request` or `fake`. */
export function routeRole(file: BundleFile): string {
  if (/\.ya?ml$/.test(file.path)) return "spec";
  if (/\.test\.[cm]?[jt]sx?$/.test(file.path)) return "tests";
  if (/\.fake\.[cm]?[jt]sx?$/.test(file.path)) return "fake";
  if (file.package_kind === "sdk") return "request";
  return "handler";
}

/**
 * The branch review: what a branch added, changed, removed and moved, per
 * package, computed from the code (see saflib/plans/branch-review.md).
 */

export type ReviewChange = "added" | "removed" | "changed" | "moved";

export type ReviewItemKind =
  | "export"
  | "cli"
  | "route"
  | "schema"
  | "table"
  | "column"
  | "migration"
  | "test"
  | "dependency"
  | "doc";

/** Where an item shows on a package page. */
export type ReviewSection = "interface" | "data-model" | "docs" | "internals" | "behaviors" | "dependencies";

/** One side (base or head) of an item. */
export interface ReviewItemSide {
  file_path: string | null;
  line: number | null;
  end_line: number | null;
  /** Short display: a signature, `POST /path`, a column definition. */
  title: string | null;
  /** The full contract compared for changes: surface, YAML, SQL, definition. */
  body: string | null;
  doc: string | null;
  /** Export kind (`function`, `interface`, …) or other subtype. */
  kind: string | null;
  /** Package entry points (`.`, `./queries/*`) that expose it; empty when internal. */
  entry_points: string[];
  fingerprint: string;
}

/** A test covering an export, and whether the branch added or removed it. */
export interface ReviewBehavior {
  name: string;
  change: "added" | "removed" | "unchanged";
  file_path: string;
  line: number | null;
}

export interface ReviewItem {
  /** Stable across commits: kind, package and name (see the plan). */
  id: string;
  kind: ReviewItemKind;
  section: ReviewSection;
  package_name: string;
  name: string;
  change: ReviewChange;
  /** For `changed`: which parts (`contract`, `doc`, `visibility`, `location`). */
  changed: string[];
  before: ReviewItemSide | null;
  after: ReviewItemSide | null;
  moved_from?: string;
  moved_to?: string;
  /** Exports: the tests that cover it at either side. */
  behaviors?: ReviewBehavior[];
  /** Columns: the table's item id; a component's props: the component's. */
  parent?: string;
  /** Tests and generated reference pages: the symbol they're about (shown inside it). */
  covers?: string;
  /** Symbols: changed written docs that mention it (their passages show inside it). */
  doc_mentions?: string[];
  /** Dependencies: the layer rule it breaks at head. */
  violation?: string;
  /** Hashes of the branch commits that changed it, oldest first. */
  commits?: string[];
  /** Public symbols: where its docs fall short (no doc comment; docs mention it but weren't updated). */
  doc_findings?: string[];
  /** Exports at head: where it's used (pages, API handlers, jobs, CLI), and whether base reaches it. */
  used_by?: {
    entries: Array<{ kind: "page" | "route" | "job" | "cli"; label: string; file_path: string }>;
    in_base: boolean;
    files: number;
    /** Whether base depends on this package at all (else the package, not each export, is unused). */
    package_used_by_base: boolean;
    /** Non-test files in other packages that import it directly (0: only its own package uses it). */
    external: number;
    /** Public, but nothing outside its package imports it (see unusedOutside in build-review). */
    unused_outside: boolean;
  };
}

/** One commit on the branch. */
export interface ReviewCommit {
  hash: string;
  subject: string;
  authored_at: string;
  /** Files it changed. */
  files: number;
}

export interface ReviewChangeCounts {
  added: number;
  changed: number;
  removed: number;
  moved: number;
}

export interface ReviewFile {
  path: string;
  old_path?: string;
  status: "added" | "removed" | "modified" | "renamed";
  added_lines: number | null;
  removed_lines: number | null;
  /** Generated output (e.g. `docs/ref/`); listed, but left out of line totals. */
  generated?: boolean;
}

export interface ReviewPackage {
  package_name: string;
  /** Repo-relative directory at head (base when removed). */
  directory: string;
  kind: string;
  description: string | null;
  change: "added" | "removed" | "changed";
  counts: Record<"interface" | "data_model" | "docs" | "internals" | "behaviors" | "dependencies", ReviewChangeCounts>;
  /** Package-level doc gaps (reference missing or stale, written docs). */
  doc_findings: string[];
  /** Public symbols with doc findings (see ReviewItem.doc_findings). */
  symbol_doc_findings: number;
  /** Packages outside the template: whether base depends on it (directly or through others). Null for base's own. */
  used_by_base: boolean | null;
  files: { changed: number; added_lines: number; removed_lines: number };
  violations: number;
}

export interface ReviewRef {
  ref: string;
  hash: string;
}

export interface BranchReview {
  base: ReviewRef;
  head: ReviewRef;
  analyzer_version: string;
  built_ms: number;
  /** The branch's commits, oldest first. */
  commits: ReviewCommit[];
  packages: ReviewPackage[];
  /** Cross-package view: moves and dependency edges. */
  distribution: {
    packages_added: string[];
    packages_removed: string[];
    moves: ReviewItem[];
    dependencies: ReviewItem[];
  };
}

export interface BranchReviewPackage {
  package: ReviewPackage;
  items: ReviewItem[];
  files: ReviewFile[];
}

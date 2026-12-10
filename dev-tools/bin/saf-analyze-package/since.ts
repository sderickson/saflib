/**
 * `saf-analyze-package --since <ref>`: the branch review's checks on the
 * command line (the same engine as the dev site's Review page). Reports what
 * changed since the branch forked from `<ref>` and where it falls short:
 * public symbols without doc comments, written docs that need updating, layer
 * violations, exports only their own package uses, and public code the
 * template never reaches.
 */
import { repoRootFor } from "@saflib/git/working-tree/repo-root";
import { join } from "node:path";
import { getBranchReview, type BuiltReview } from "@saflib/review/branch/build-review";
import { createDirectoryFactStore } from "@saflib/review/facts/directory-store";

export interface BranchReport {
  text: string;
  /** Doc gaps and layer violations: what `--strict` fails on. */
  blocking: number;
}

/** The report for a built review (pure, for tests). */
export function formatBranchReport(built: BuiltReview, refs: { since: string; head: string }): BranchReport {
  const { review, packages } = built;
  const out: string[] = [];
  out.push(
    `# ${refs.head} since its fork from ${refs.since} (${review.base.hash.slice(0, 8)}..${review.head.hash.slice(0, 8)}): ${review.packages.length} packages changed`,
  );

  const gaps = review.packages.filter((p) => p.doc_findings.length || p.symbol_doc_findings);
  const docTotal = gaps.reduce((n, p) => n + p.doc_findings.length + p.symbol_doc_findings, 0);
  out.push("", `## Docs (${docTotal} gaps in ${gaps.length} packages)`);
  for (const p of gaps) {
    out.push("", p.package_name);
    for (const f of p.doc_findings) out.push(`  - ${f}`);
    for (const i of packages.get(p.package_name)?.items ?? []) {
      if (i.doc_findings?.length) out.push(`  - ${i.name}: ${i.doc_findings.join("; ")}`);
    }
  }

  const violations = review.packages.filter((p) => p.violations > 0);
  const violationTotal = violations.reduce((n, p) => n + p.violations, 0);
  out.push("", `## Layer violations (${violationTotal})`);
  for (const p of packages.values()) {
    for (const i of p.items) if (i.violation) out.push(`${p.package.package_name}: ${i.name}: ${i.violation}`);
  }

  const internalOnly = [...packages.values()]
    .map((p) => ({ name: p.package.package_name, items: p.items.filter((i) => i.used_by?.unused_outside) }))
    .filter((p) => p.items.length);
  out.push(
    "",
    `## Exported, but only used inside the package (${internalOnly.reduce((n, p) => n + p.items.length, 0)} in ${internalOnly.length} packages)`,
    "Stop exporting each (move it under internal/), or use it from another package.",
  );
  for (const p of internalOnly) out.push(`${p.name}: ${[...new Set(p.items.map((i) => i.name))].join(", ")}`);

  // Only where the template is in the tree (saflib); products get no such section.
  const hasTemplate = review.packages.some((p) => p.used_by_base !== null) || [...packages.values()].some((p) => p.items.some((i) => i.used_by?.package_used_by_base));
  if (!hasTemplate) return { text: out.join("\n"), blocking: docTotal + violationTotal };
  const unusedPackages = review.packages.filter((p) => p.used_by_base === false);
  out.push("", "## Not used by the template (base)");
  if (unusedPackages.length) out.push(`Packages base doesn't depend on: ${unusedPackages.map((p) => p.package_name).join(", ")}`);
  for (const p of packages.values()) {
    const items = p.items.filter(
      (i) =>
        i.used_by?.package_used_by_base &&
        !i.used_by.in_base &&
        !i.used_by.unused_outside &&
        i.section === "interface" &&
        i.change !== "removed" &&
        !(i.after?.file_path ?? "").startsWith("base/"),
    );
    if (items.length) out.push(`${p.package.package_name}: ${items.map((i) => i.name).join(", ")}`);
  }

  return { text: out.join("\n"), blocking: docTotal + violationTotal };
}

export interface RunSinceOptions {
  since: string;
  head?: string;
  productRoot?: string;
  strict?: boolean;
}

/** Run the branch checks for the git repository at the working directory. */
export async function runSince(options: RunSinceOptions): Promise<void> {
  const { result: repo_root, error } = repoRootFor(process.cwd());
  if (error) throw error;
  const head = options.head ?? "HEAD";
  // Parsed file facts are cached per blob, so later runs only parse what changed.
  const store = createDirectoryFactStore(join(repo_root, "node_modules", ".cache", "saf-review"));
  const built = await getBranchReview(store, { repo_root, product_root: options.productRoot ?? "" }, options.since, head);
  if (built.error) throw built.error;
  const report = formatBranchReport(built.result, { since: options.since, head });
  console.log(report.text);
  if (options.strict && report.blocking > 0) process.exitCode = 1;
}

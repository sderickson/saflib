import type { Command } from "commander";
import { devSiteDb } from "@saflib/dev-site-db/instances";
import { getBranchReview } from "../../review/build-review.ts";
import { resolveDbPath, resolveMainRef, resolveProductRoot, resolveRepoRoot } from "./defaults.ts";
import { ensureCliDbAvailable } from "./ensure-db.ts";

/**
 * The branch review's checks, for CI or before pushing: doc gaps (per public
 * symbol and per package) and public saflib code the template never uses.
 * Same engine and cache as the dev site's Review page.
 */
export const addCheckCommand = (program: Command) => {
  program
    .command("check")
    .description(
      "Check a branch against its fork point: docs that didn't keep up with public interface changes, and public code the template (base) never uses. --strict exits 1 on doc gaps.",
    )
    .option("--base <ref>", "Base ref (default: the main ref)")
    .option("--head <ref>", "Head ref", "HEAD")
    .option("--repo-root <path>", "Repo root (default: cwd or DEV_SITE_REPO_ROOT)")
    .option("--product-root <path>", "Product root within the repo")
    .option("--main-ref <ref>", "Main branch ref")
    .option("--db <path>", "Dev-site sqlite path (parse cache)")
    .option("--strict", "Exit 1 when there are doc gaps")
    .action(async (opts: { base?: string; head: string; repoRoot?: string; productRoot?: string; mainRef?: string; db?: string; strict?: boolean }) => {
      const repo_root = resolveRepoRoot(opts.repoRoot);
      const dbPath = resolveDbPath(repo_root, opts.db);
      ensureCliDbAvailable(dbPath, "write");
      const product_root = resolveProductRoot(opts.productRoot, dbPath);
      const base = opts.base ?? resolveMainRef(opts.mainRef);
      const dbKey = devSiteDb.connect({ onDisk: dbPath });
      try {
        const r = await getBranchReview(dbKey, { repo_root, product_root }, base, opts.head);
        if (r.error) throw r.error;
        const { review, packages } = r.result;
        console.log(`# ${opts.head} since its fork from ${base} (${review.base.hash.slice(0, 8)}..${review.head.hash.slice(0, 8)}): ${review.packages.length} packages changed`);

        const gaps = review.packages.filter((p) => p.doc_findings.length || p.symbol_doc_findings);
        const total = gaps.reduce((n, p) => n + p.doc_findings.length + p.symbol_doc_findings, 0);
        console.log(`\n## Docs (${total} gaps in ${gaps.length} packages)`);
        for (const p of gaps) {
          console.log(`\n${p.package_name}`);
          for (const f of p.doc_findings) console.log(`  - ${f}`);
          for (const i of packages.get(p.package_name)?.items ?? []) {
            if (i.doc_findings?.length) console.log(`  - ${i.name}: ${i.doc_findings.join("; ")}`);
          }
        }

        const unusedPackages = review.packages.filter((p) => p.used_by_base === false);
        console.log(`\n## Not used by base`);
        if (unusedPackages.length) console.log(`Packages base doesn't depend on: ${unusedPackages.map((p) => p.package_name).join(", ")}`);
        for (const p of packages.values()) {
          const items = p.items.filter(
            (i) =>
              i.used_by?.package_used_by_base &&
              !i.used_by.in_base &&
              i.section === "interface" &&
              i.change !== "removed" &&
              !(i.after?.file_path ?? "").startsWith("base/"),
          );
          if (items.length) console.log(`${p.package.package_name}: ${items.map((i) => i.name).join(", ")}`);
        }

        // Exports nothing outside their package imports.
        const unused = [...packages.values()]
          .map((p) => ({ name: p.package.package_name, items: p.items.filter((i) => i.used_by?.unused_outside) }))
          .filter((p) => p.items.length);
        console.log(`\n## Exported, but only used inside the package (${unused.reduce((n, p) => n + p.items.length, 0)} in ${unused.length} packages)`);
        console.log("Stop exporting each (move it under internal/), or use it from another package.");
        for (const p of unused) console.log(`${p.name}: ${[...new Set(p.items.map((i) => i.name))].join(", ")}`);

        if (opts.strict && gaps.length) process.exitCode = 1;
      } finally {
        devSiteDb.disconnect(dbKey);
      }
    });
};

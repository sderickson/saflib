import { describe, expect, it } from "vitest";
import type { BuiltReview } from "@saflib/review/branch/build-review";
import type { ReviewItem, ReviewPackage } from "@saflib/review/branch/types";
import { formatBranchReport } from "./since.ts";

const counts = { added: 0, changed: 0, removed: 0, moved: 0 };
const pkg = (over: Partial<ReviewPackage>): ReviewPackage =>
  ({
    package_name: "@acme/lib",
    directory: "lib",
    kind: "lib",
    description: null,
    change: "changed",
    counts: { interface: counts, data_model: counts, docs: counts, internals: counts, behaviors: counts, dependencies: counts },
    files: { changed: 1, added_lines: 1, removed_lines: 0 },
    violations: 0,
    used_by_base: true,
    doc_findings: [],
    symbol_doc_findings: 0,
    ...over,
  }) as ReviewPackage;
const item = (over: Partial<ReviewItem>): ReviewItem =>
  ({ id: "export:@acme/lib:x", kind: "export", section: "interface", package_name: "@acme/lib", name: "x", change: "added", changed: [], before: null, after: null, ...over }) as ReviewItem;

function built(row: ReviewPackage, items: ReviewItem[]): BuiltReview {
  return {
    review: { base: { ref: "main", hash: "a".repeat(40) }, head: { ref: "HEAD", hash: "b".repeat(40) }, packages: [row] },
    packages: new Map([[row.package_name, { package: row, items }]]),
  } as unknown as BuiltReview;
}

describe("formatBranchReport", () => {
  it("lists doc gaps and layer violations, which --strict fails on", () => {
    const row = pkg({ doc_findings: ["Reference docs are older than the last public change"], symbol_doc_findings: 1, violations: 1 });
    const report = formatBranchReport(
      built(row, [
        item({ name: "listThings", doc_findings: ["No doc comment, so it's blank in the reference docs"] }),
        item({ id: "dependency:@acme/lib:@acme/db", kind: "dependency", section: "dependencies", name: "@acme/db", violation: "lib may not import db" }),
      ]),
      { since: "main", head: "HEAD" },
    );
    expect(report.blocking).toBe(3);
    expect(report.text).toContain("## Docs (2 gaps in 1 packages)");
    expect(report.text).toContain("  - listThings: No doc comment");
    expect(report.text).toContain("@acme/lib: @acme/db: lib may not import db");
  });

  it("reports internal-only exports without blocking on them", () => {
    const row = pkg({});
    const report = formatBranchReport(
      built(row, [item({ name: "helper", used_by: { entries: [], in_base: false, files: 0, package_used_by_base: true, external: 0, unused_outside: true } })]),
      { since: "main", head: "HEAD" },
    );
    expect(report.blocking).toBe(0);
    expect(report.text).toContain("@acme/lib: helper");
  });
});

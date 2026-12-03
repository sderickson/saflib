import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import ReviewPage from "./ReviewPage.vue";
import { router } from "./test_router.ts";
import { mountTestApp } from "../test-app.ts";

type Review = DevSiteResponseBody["getBranchReview"][200];
type ReviewPackage = DevSiteResponseBody["getBranchReviewPackage"][200];

const counts = (o: Partial<Record<"added" | "changed" | "removed" | "moved", number>> = {}) => ({ added: 0, changed: 0, removed: 0, moved: 0, ...o });
const row = {
  package_name: "@fixture/a",
  directory: "a",
  kind: "lib",
  description: "Adds numbers",
  change: "changed" as const,
  counts: { interface: counts({ changed: 1 }), data_model: counts(), docs: counts(), internals: counts(), behaviors: counts({ added: 1 }), dependencies: counts() },
  files: { changed: 2, added_lines: 5, removed_lines: 1 },
  violations: 0,
  doc_findings: [],
  symbol_doc_findings: 0,
  used_by_base: true,
};
const side = (title: string) => ({ file_path: "a/lib.ts", line: 2, end_line: 2, title, body: title, doc: "Adds.", kind: "function", entry_points: ["."], fingerprint: title });

const review: Review = {
  review: {
    base: { ref: "main", hash: "a".repeat(40) },
    head: { ref: "HEAD", hash: "b".repeat(40) },
    analyzer_version: "12",
    built_ms: 12,
    commits: [{ hash: "c".repeat(40), subject: "Add b to add", authored_at: "2026-11-01T00:00:00Z", files: 2 }],
    packages: [row],
    distribution: { packages_added: [], packages_removed: [], moves: [], dependencies: [] },
  },
};
const pkg: ReviewPackage = {
  review_package: {
    package: row,
    items: [
      {
        id: "export:@fixture/a:add",
        kind: "export",
        section: "interface",
        package_name: "@fixture/a",
        name: "add",
        change: "changed",
        changed: ["contract"],
        before: side("(a: number): number"),
        after: side("(a: number, b: number): number"),
        behaviors: [{ name: "add > adds two", change: "added", file_path: "a/lib.test.ts", line: 3 }],
        doc_mentions: ["doc:@fixture/a:docs/01-overview.md"],
      },
      {
        id: "test:@fixture/a:add > adds two",
        kind: "test",
        section: "behaviors",
        package_name: "@fixture/a",
        name: "add > adds two",
        change: "added",
        changed: [],
        before: null,
        after: { ...side("add > adds two"), file_path: "a/lib.test.ts" },
        covers: "export:@fixture/a:add",
      },
      {
        id: "doc:@fixture/a:docs/ref/functions/add.md",
        kind: "doc",
        section: "docs",
        package_name: "@fixture/a",
        name: "docs/ref/functions/add.md",
        change: "changed",
        changed: ["contract"],
        before: { ...side(""), kind: "generated", body: "# add\n\n(a)" },
        after: { ...side(""), kind: "generated", body: "# add\n\n(a, b)" },
        covers: "export:@fixture/a:add",
      },
      {
        id: "doc:@fixture/a:docs/01-overview.md",
        kind: "doc",
        section: "docs",
        package_name: "@fixture/a",
        name: "docs/01-overview.md",
        change: "changed",
        changed: ["contract"],
        before: { ...side(""), kind: "written", body: "# A\n\nCall `add(a)`." },
        after: { ...side(""), kind: "written", body: "# A\n\nCall `add(a, b)`." },
      },
    ],
    files: [{ path: "a/lib.ts", status: "modified", added_lines: 5, removed_lines: 1 }],
  },
};

describe("ReviewPage", () => {
  stubGlobals();
  setupMockServer([
    http.get("http://test.localhost:3000/api/review", () => HttpResponse.json(review)),
    http.get("http://test.localhost:3000/api/review/package", () => HttpResponse.json(pkg)),
  ]);

  it("summarizes packages, then shows a package's interface changes with before/after", async () => {
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.text()).toContain("@fixture/a"));
    expect(wrapper.text()).toContain("1 packages changed");

    await router.push("/review?package=@fixture/a&item=export:@fixture/a:add");
    await vi.waitFor(() => expect(wrapper.text()).toContain("Public interface"));
    await vi.waitFor(() => expect(wrapper.text()).toContain("(a: number, b: number): number"));
    expect(wrapper.text()).toContain("public via .");
    // The symbol carries its test, reference page and the doc passage that mentions it.
    const item = wrapper.find('[data-item-id="export:@fixture/a:add"]');
    expect(item.find('[data-test="item-tests"]').text()).toContain("add > adds two");
    expect(item.find('[data-test="item-reference"]').text()).toContain("(a, b)");
    expect(item.find('[data-test="item-doc-mentions"]').text()).toContain("Call `add(a, b)`.");
    // So Tests has nothing left, and the written doc is in the Overview too.
    expect(wrapper.find('[data-section="behaviors"]').exists()).toBe(false);
    expect(wrapper.find('[data-section="docs"]').text()).toContain("docs/01-overview.md");
  });
});

describe("ReviewPage narrative", () => {
  stubGlobals();
  const markdown = "# Faster digest\n\nWhy.\n\n## Feature: Recorded totals {#digest-speed}\n\nCommits: 67e8d78c\n\nWhat.\n";
  setupMockServer([
    http.get("http://test.localhost:3000/api/review", () => HttpResponse.json(review)),
    http.get("http://test.localhost:3000/api/review/narrative", () =>
      HttpResponse.json({
        narrative: {
          branch: "b",
          base: "main",
          title: "Faster digest",
          overview: "Why.",
          bundles: [{ slug: "digest-speed", kind: "feature", title: "Recorded totals", summary: "What.", commits: ["67e8d78c"], questions: [] }],
          markdown,
          updated_at: "2026-11-30T00:00:00.000Z",
        },
        unassigned: [],
      }),
    ),
    http.get("http://test.localhost:3000/api/review/export", () => HttpResponse.json({ markdown: "# Faster digest\n\nThe PR description.\n" })),
  ]);

  it("copies the review as a PR description", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-test="copy-for-pr"]').exists()).toBe(true));
    await wrapper.find('[data-test="copy-for-pr"]').trigger("click");
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(writeText.mock.calls[0]![0]).toBe("# Faster digest\n\nThe PR description.\n");
    await vi.waitFor(() => expect(wrapper.find('[data-test="copy-for-pr"]').text()).toContain("Copied"));
  });
});

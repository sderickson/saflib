import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import ReviewPage from "./ReviewPage.vue";
import { resetReviewMarksForTests } from "../review-marks.ts";
import { router } from "./test_router.ts";
import { useLandSheet } from "../land-sheet.ts";
import { autoUnmountEachTest, mountTestApp } from "../test-app.ts";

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
    await router.push("/review?tab=packages");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.text()).toContain("@fixture/a"));
    expect(wrapper.text()).toContain("1 packages changed");

    await router.push("/review?package=@fixture/a&item=export:@fixture/a:add");
    await vi.waitFor(() => expect(wrapper.text()).toContain("Public interface"));
    await vi.waitFor(() => expect(wrapper.text()).toContain("(a: number, b: number): number"));
    // The focused symbol opens full screen (the dialog is in the body), with its
    // exposure, test, reference page and the doc passage that mentions it.
    await vi.waitFor(() => expect(document.querySelector('[data-test="item-dialog"]')).not.toBeNull());
    const dialog = document.querySelector('[data-test="item-dialog"]')!;
    expect(dialog.textContent).toContain("public via .");
    expect(dialog.querySelector('[data-test="item-tests"]')!.textContent).toContain("add > adds two");
    expect(dialog.querySelector('[data-test="item-reference"]')!.textContent).toContain("(a, b)");
    expect(dialog.querySelector('[data-test="item-doc-mentions"]')!.textContent).toContain("Call `add(a, b)`.");
    // So Tests has nothing left, and the written doc is in the Overview too.
    expect(wrapper.find('[data-section="behaviors"]').exists()).toBe(false);
    expect(wrapper.find('[data-section="docs"]').text()).toContain("docs/01-overview.md");
  });
});

describe("ReviewPage narrative", () => {
  stubGlobals();
  let approval: { head: string; approved_at: string } | null = null;
  const approvals: unknown[] = [];
  const markdown = "# Faster digest\n\nWhy.\n\n## Feature: Recorded totals {#digest-speed}\n\nCommits: 67e8d78c\n\nWhat.\n";
  const server = setupMockServer([
    http.get("http://test.localhost:3000/api/landings", () => HttpResponse.json({ problem: "No runner.", landings: [] })),
    http.get("http://test.localhost:3000/api/deployments", () => HttpResponse.json({ problem: "No runner.", deployments: [] })),
    http.get("http://test.localhost:3000/api/review", () => HttpResponse.json(review)),
    http.get("http://test.localhost:3000/api/review/narrative", () =>
      HttpResponse.json({
        narrative: {
          branch: "b",
          base: "main",
          title: "Faster digest",
          overview: "Why.",
          bundles: [
            {
              slug: "digest-speed",
              kind: "feature",
              title: "Recorded totals",
              summary: "What.",
              commits: ["67e8d78c"],
              questions: [],
              comments: [],
              verify: { result: "fail", tier: "fast", at: new Date().toISOString(), failed: ["typecheck"] },
            },
          ],
          markdown,
          updated_at: "2026-11-30T00:00:00.000Z",
          head_sha: "bbbbbbbbbbbb",
          approval,
        },
        unassigned: [],
      }),
    ),
    http.put("http://test.localhost:3000/api/review/approval", async ({ request }) => {
      const body = (await request.json()) as { approved: boolean; head_sha: string };
      approvals.push(body);
      approval = body.approved ? { head: body.head_sha, approved_at: "2026-12-16T00:00:00.000Z" } : null;
      return HttpResponse.json({ approval });
    }),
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

  it("approves the head the page shows, and says when new commits came after an approval", async () => {
    approval = { head: "aaaaaaaaaaaa", approved_at: "2026-12-15T00:00:00.000Z" };
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-test="approval-chip"]').text()).toContain("New commits since your approval"));
    await wrapper.find('[data-test="approve"]').trigger("click");
    await vi.waitFor(() => expect(wrapper.find('[data-test="approval-chip"]').text()).toContain("Approved to land"));
    expect(approvals).toEqual([expect.objectContaining({ approved: true, head_sha: "bbbbbbbbbbbb" })]);
    await wrapper.find('[data-test="withdraw"]').trigger("click");
    await vi.waitFor(() => expect(wrapper.find('[data-test="approve"]').exists()).toBe(true));
    expect(wrapper.find('[data-test="approval-chip"]').exists()).toBe(false);
    approval = null;
  });

  it("offers to land once approved, and shows how that goes", async () => {
    const landings: DevSiteResponseBody["listLandings"][200]["landings"] = [];
    const asked: unknown[] = [];
    server.use(
      http.get("http://test.localhost:3000/api/landings", () => HttpResponse.json({ problem: null, landings })),
      http.post("http://test.localhost:3000/api/landings", async ({ request }) => {
        asked.push(await request.json());
        const landing = { repo: "@shop", branch: "b", status: "failed" as const, step: null, log: "Opened https://github.com/acme/shop/pull/7\nCI failed" };
        landings.push(landing);
        return HttpResponse.json({ landing });
      }),
    );
    await router.push("/review?repo=@shop");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-test="approve"]').exists()).toBe(true));
    expect(wrapper.find('[data-test="land"]').exists()).toBe(false);
    await wrapper.find('[data-test="approve"]').trigger("click");
    await vi.waitFor(() => expect(wrapper.find('[data-test="land"] button').text()).toBe("Land into main"));
    await wrapper.find('[data-test="land"] button').trigger("click");
    await vi.waitFor(() => expect(wrapper.find('[data-test="land"]').text()).toContain("CI failed"));
    expect(asked).toEqual([{ repo: "@shop", branch: "b" }]);
    expect(useLandSheet().pick(landings)?.branch).toBe("b");
    useLandSheet().close(landings[0]!);
    expect(wrapper.find('[data-test="land"] a').attributes("href")).toBe("https://github.com/acme/shop/pull/7");
    expect(wrapper.find('[data-test="land"] button').text()).toBe("Try again");
    approval = null;
  });

  it("says when saf-verify failed on a bundle's last commit, and which checks", async () => {
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-test="review-verify"]').exists()).toBe(true));
    const chip = wrapper.find('[data-test="review-verify"]');
    expect(chip.text()).toBe("verify failed");
    expect(chip.attributes("title")).toContain("failed: typecheck");
  });
});

describe("ReviewPage of a branch that landed", () => {
  stubGlobals();
  const head = "d".repeat(40);
  const asked: string[] = [];
  const bundle = {
    slug: "thing",
    kind: "fix",
    title: "Thing",
    summary: "What.",
    commits: [head],
    questions: [
      {
        id: "keep",
        prompt: "Keep it?",
        context: "",
        options: [{ id: "yes", label: "Yes", current: true }],
        current_text: null,
        answer: { choice: "yes", text: "For now", answered_at: "2026-12-29T00:00:00.000Z" },
        status: "settled",
      },
    ],
    comments: [{ id: "c1", body: "Nice", created_at: "2026-12-29T00:00:00.000Z" }],
    verify: null,
  };
  const narrative = {
    branch: "topic",
    base: "e".repeat(40),
    title: "Topic",
    overview: "Why.",
    bundles: [bundle],
    markdown: "",
    updated_at: "2026-12-30T00:00:00.000Z",
    head_sha: head,
    approval: { head: "f".repeat(40), approved_at: "2026-12-30T00:00:00.000Z" },
    landed: { merge: "1234567890", landed_at: "2026-12-30T01:00:00.000Z", pull_request: 7, saved: true },
  };
  setupMockServer([
    http.get("http://test.localhost:3000/api/review", () => HttpResponse.json(review)),
    http.get("http://test.localhost:3000/api/review/bundle", () => HttpResponse.json({ items: [], files: [], routes: [] })),
    http.get("http://test.localhost:3000/api/review/narrative", ({ request }) => {
      asked.push(new URL(request.url).searchParams.get("repo") ?? "");
      return HttpResponse.json({ narrative, unassigned: [], submodules: [] });
    }),
  ]);

  it("shows what was said, with nothing to change, for whichever repository has the commit", async () => {
    await router.push(`/review?repo=@shop/lib&base=${narrative.base}&head=${head}`);
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-test="landed"]').exists()).toBe(true));
    expect(new Set(asked)).toEqual(new Set(["@shop/lib"]));
    expect(wrapper.find('[data-test="landed"]').text()).toMatch(/^Landed .* as #7, in 12345678\. You approved it /);
    expect(wrapper.find('[data-test="question-answer"]').text()).toBe("Your note: For now");
    expect(wrapper.find('[data-comment="c1"]').text()).toContain("Nice");
    for (const control of ["question-save", "question-text", "comment-input", "delete-comment", "approval", "approve", "copy-for-pr"]) {
      expect(wrapper.find(`[data-test="${control}"]`).exists(), control).toBe(false);
    }
    expect(wrapper.find('[data-test="to-history"]').attributes("href")).toBe("/history?repo=@shop/lib");
    wrapper.unmount();
  });
});

describe("ReviewPage features: files to review, and a submodule's review", () => {
  stubGlobals();
  // A page left mounted would answer the keyboard test's keys too.
  autoUnmountEachTest();
  const narrativeOf = (title: string, slug: string) => ({
    branch: "b",
    base: "main",
    title,
    overview: "Why.",
    bundles: [{ slug, kind: "feature", title: `${title} feature`, summary: "What.", commits: ["67e8d78c"], questions: [], comments: [] }],
    markdown: `# ${title}\n`,
    updated_at: "2026-11-30T00:00:00.000Z",
    head_sha: "cccccccccccc",
    approval: null,
  });
  const diffed: Record<string, string>[] = [];
  const posted: Array<Record<string, unknown>> = [];
  const file = (path: string) => ({ path, status: "modified", added_lines: 2, removed_lines: 1, head_blob: `blob-${path}`, package_name: "@fixture/a", package_directory: path.split("/")[0]! });
  setupMockServer([
    http.get("http://test.localhost:3000/api/review", () => HttpResponse.json(review)),
    http.get("http://test.localhost:3000/api/review/narrative", ({ request }) => {
      const repo = new URL(request.url).searchParams.get("repo");
      return HttpResponse.json(
        repo === "lib"
          ? { narrative: narrativeOf("Lib work", "lib-thing"), unassigned: [], submodules: [] }
          : { narrative: narrativeOf("Product work", "thing"), unassigned: [], submodules: ["lib"] },
      );
    }),
    http.post("http://test.localhost:3000/api/review/comments", async ({ request }) => {
      posted.push((await request.json()) as Record<string, unknown>);
      return HttpResponse.json({ comment: { id: "c1", body: "One port.", created_at: "2026-12-05T00:00:00.000Z" } });
    }),
    http.get("http://test.localhost:3000/api/review/bundle", ({ request }) => {
      const repo = new URL(request.url).searchParams.get("repo");
      return HttpResponse.json({ items: [], files: repo === "lib" ? [file("lib/x.ts")] : [file("a/lib.ts"), file("a/lib.test.ts")] });
    }),
    http.get("http://test.localhost:3000/api/repo/diff", ({ request }) => {
      diffed.push(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json({ diff: "", truncated: false });
    }),
  ]);

  it("walks and marks the cards from the keyboard", async () => {
    resetReviewMarksForTests();
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    const product = () => wrapper.find('[data-repo="."] [data-bundle="thing"]');
    const lib = () => wrapper.find('[data-repo="lib"] [data-bundle="lib-thing"]');
    await vi.waitFor(() => expect(lib().text()).toContain("0 of 1 files reviewed"));
    await vi.waitFor(() => expect(product().text()).toContain("0 of 2 files reviewed"));
    const press = async (key: string, target: EventTarget = window) => {
      target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      await wrapper.vm.$nextTick();
    };
    const current = () => wrapper.findAll(".review-cursor--current").map((c) => c.attributes("data-package") + " in " + c.element.closest("[data-bundle]")!.getAttribute("data-bundle"));

    await press("j");
    expect(current()).toEqual(["@fixture/a in thing"]);
    // r marks the card and goes on to the next one with anything unreviewed.
    await press("r");
    await vi.waitFor(() => expect(product().text()).toContain("2 of 2 files reviewed"));
    expect(current()).toEqual(["@fixture/a in lib-thing"]);
    // k skips reviewed cards (there's none unreviewed before this one); p doesn't.
    await press("k");
    expect(current()).toEqual(["@fixture/a in lib-thing"]);
    await press("p");
    expect(current()).toEqual(["@fixture/a in thing"]);
    await press("n");
    expect(current()).toEqual(["@fixture/a in lib-thing"]);
    // u puts the marks back, and the cursor.
    await press("u");
    await vi.waitFor(() => expect(product().text()).toContain("0 of 2 files reviewed"));
    expect(current()).toEqual(["@fixture/a in thing"]);
    await press("J");
    expect(current()).toEqual(["@fixture/a in lib-thing"]);
    await press("K");
    expect(current()).toEqual(["@fixture/a in thing"]);
    // Typing in a box isn't a shortcut.
    await press("j", product().find('[data-test="comment-input"] textarea').element);
    expect(current()).toEqual(["@fixture/a in thing"]);
    await press("?");
    await vi.waitFor(() => expect(document.body.querySelector('[data-test="keys-help"]')?.textContent).toContain("Next / previous card"));
  });

  it("opens a file to what the bundle's own commits did to it", async () => {
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-file="lib/x.ts"]').exists()).toBe(true));
    await wrapper.find('[data-file="lib/x.ts"] [data-test="open-diff"]').trigger("click");
    await vi.waitFor(() => expect(diffed).toEqual([expect.objectContaining({ prefix: "lib/x.ts", commits: "67e8d78c", repo: "lib" })]));
  });

  it("shows the submodule's review after this repository's, and checks off files and packages in place", async () => {
    resetReviewMarksForTests();
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.find('[data-repo="lib"]').exists()).toBe(true));
    expect(wrapper.find('[data-repo="."]').text()).toContain("Product work");
    expect(wrapper.find('[data-repo="lib"]').text()).toContain("Lib work");

    const bundle = () => wrapper.find('[data-bundle="thing"]');
    await vi.waitFor(() => expect(bundle().text()).toContain("0 of 2 files reviewed"));
    expect(bundle().findAll("[data-file]").map((f) => f.attributes("data-file"))).toEqual(["a/lib.test.ts", "a/lib.ts"]);

    await bundle().find('[data-file="a/lib.ts"] [data-test="mark-reviewed"]').trigger("click");
    await vi.waitFor(() => expect(bundle().text()).toContain("1 of 2 files reviewed"));
    // Checked files stay where they are.
    expect(bundle().findAll("[data-file]").map((f) => f.attributes("data-file"))).toEqual(["a/lib.test.ts", "a/lib.ts"]);
    expect(bundle().find('[data-file="a/lib.ts"] [data-test="unmark-reviewed"]').exists()).toBe(true);
    // Paths are relative to the package, under its name and directory.
    expect(bundle().find('[data-package="@fixture/a"]').text()).toContain("a/");
    expect(bundle().find('[data-file="a/lib.test.ts"] .review-file__path').text()).toBe("lib.test.ts");

    // The package's check marks the rest of its files.
    await bundle().find('[data-package="@fixture/a"] .review-bundle__package-head [data-test="mark-reviewed"]').trigger("click");
    await vi.waitFor(() => expect(bundle().text()).toContain("2 of 2 files reviewed"));

    // A comment on the feature goes to the dev site, for this repository.
    await bundle().find('[data-test="comment-input"] textarea').setValue("One port.");
    await bundle().find('[data-test="post-comment"]').trigger("click");
    await vi.waitFor(() => expect(posted).toHaveLength(1));
    expect(posted[0]).toMatchObject({ bundle: "thing", body: "One port." });
    expect(posted[0]!.repo).toBeUndefined();
  });

});


describe("ReviewPage features: routes", () => {
  stubGlobals();
  const file = (path: string, package_name: string, package_kind: string) => ({
    path,
    status: "added",
    added_lines: 3,
    removed_lines: 0,
    head_blob: `blob-${path}`,
    package_name,
    package_directory: path.split("/")[0]!,
    package_kind,
  });
  setupMockServer([
    http.get("http://test.localhost:3000/api/review", () => HttpResponse.json(review)),
    http.get("http://test.localhost:3000/api/review/narrative", () =>
      HttpResponse.json({
        narrative: {
          branch: "b",
          base: "main",
          title: "Things",
          overview: "Why.",
          bundles: [{ slug: "things", kind: "feature", title: "Make things", summary: "What.", commits: ["67e8d78c"], questions: [], comments: [] }],
          markdown: "# Things\n",
          updated_at: "2026-11-30T00:00:00.000Z",
          head_sha: "cccccccccccc",
          approval: null,
        },
        unassigned: [],
        submodules: [],
      }),
    ),
    http.get("http://test.localhost:3000/api/review/bundle", () =>
      HttpResponse.json({
        // A reference page the bundle's commits wrote at another path: its item has no file in the list.
        items: [
          {
            id: "doc:@x/http:http/docs/ref/functions/moved.md",
            kind: "doc",
            section: "docs",
            package_name: "@x/http",
            name: "docs/ref/functions/moved.md",
            change: "added",
            changed: [],
            before: null,
            after: { ...side(""), file_path: "http/docs/ref/functions/moved.md", kind: "generated" },
          },
        ],
        files: [
          file("spec/routes/things/create.yaml", "@x/spec", "spec"),
          file("spec/docs/ref/create.md", "@x/spec", "spec"),
          file("http/handlers/things/create.ts", "@x/http", "http"),
          file("http/lib.ts", "@x/http", "http"),
        ],
        routes: [
          {
            operation_id: "createThing",
            method: "POST",
            path: "/things",
            summary: "Make a thing",
            description: "Makes one thing, once.",
            spec_package: "@x/spec",
            files: ["spec/routes/things/create.yaml", "http/handlers/things/create.ts"],
            request_schemas: [],
            response_schemas: ["Thing"],
            used_by: [],
          },
        ],
      }),
    ),
  ]);

  it("shows a route's files together under its spec's description, and leaves generated reference out", async () => {
    resetReviewMarksForTests();
    await router.push("/review");
    const wrapper = mountTestApp(ReviewPage, { propsData: { subdomain: "test" } });
    const bundle = () => wrapper.find('[data-bundle="things"]');
    await vi.waitFor(() => expect(bundle().find('[data-route="createThing"]').exists()).toBe(true));
    const route = bundle().find('[data-route="createThing"]');
    expect(route.text()).toContain("POST");
    expect(route.text()).toContain("Makes one thing, once.");
    expect(route.findAll("[data-file]").map((f) => f.attributes("data-file"))).toEqual(["spec/routes/things/create.yaml", "http/handlers/things/create.ts"]);
    // The rest stay by package; the reference page isn't listed or counted.
    expect(bundle().findAll(".review-bundle__package [data-file]").map((f) => f.attributes("data-file"))).toEqual(["http/lib.ts"]);
    expect(bundle().text()).toContain("0 of 3 files reviewed");
    expect(bundle().find('[data-test="hidden-references"]').text()).toContain("1 generated reference page not shown (in @x/spec)");

    await route.find('.review-route__head [data-test="mark-reviewed"]').trigger("click");
    await vi.waitFor(() => expect(bundle().text()).toContain("2 of 3 files reviewed"));
  });
});

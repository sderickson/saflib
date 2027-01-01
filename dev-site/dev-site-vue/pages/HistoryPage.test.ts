import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import { autoUnmountEachTest, mountTestApp } from "../test-app.ts";
import HistoryPage from "./HistoryPage.vue";
import { router } from "./test_router.ts";

type Landed = DevSiteResponseBody["listLandedReviews"][200];

const landed = (n: number, patch: Partial<Landed["landed"][number]> = {}): Landed["landed"][number] => ({
  merge: `merge${n}`,
  base: `base${n}`,
  head: `head${n}`,
  title: `Branch ${n}`,
  pull_request: n,
  landed_at: "2026-12-30T12:00:00Z",
  bundles: [{ kind: "fix", title: "Thing" }],
  saved: true,
  questions: 2,
  comments: 1,
  approved_at: "2026-12-30T11:00:00Z",
  ...patch,
});

describe("HistoryPage", () => {
  stubGlobals();
  autoUnmountEachTest();
  setupMockServer([
    http.get("http://test.localhost:3000/api/review/landed", ({ request }) => {
      const query = new URL(request.url).searchParams;
      const repos = ["saflib", "@shop"];
      if (query.get("repo") === "@shop") return HttpResponse.json({ landed: [landed(9, { title: "Shop work" })], more: false, repos } satisfies Landed);
      const all = [landed(2), landed(1, { saved: false, approved_at: null, questions: 0, comments: 0, pull_request: null, bundles: [{ kind: null, title: "Old" }] })];
      const more = query.get("limit") === "30";
      return HttpResponse.json({ landed: more ? all.slice(0, 1) : all, more, repos } satisfies Landed);
    }),
  ]);

  it("lists what landed, with what was kept of each review, and shows older ones", async () => {
    await router.push("/history");
    const wrapper = mountTestApp(HistoryPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.findAll('[data-test="landed-review"]')).toHaveLength(1));
    const first = wrapper.find('[data-test="landed-review"]');
    expect(first.find("a").attributes("href")).toBe("/review?base=base2&head=head2");
    expect(first.text()).toContain("#2");
    expect(first.find('[data-test="landed-said"]').text()).toBe("Approved · 2 questions · 1 comment");

    await wrapper.find('[data-test="history-more"]').trigger("click");
    await vi.waitFor(() => expect(wrapper.findAll('[data-test="landed-said"]').at(1)?.text()).toBe("No review notes kept, only its commits"));
    expect(wrapper.find('[data-test="history-more"]').exists()).toBe(false);
  });

  it("shows another repository's", async () => {
    await router.push("/history?repo=@shop");
    const wrapper = mountTestApp(HistoryPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.text()).toContain("Shop work"));
    expect(wrapper.find('[data-test="landed-review"] a').attributes("href")).toBe("/review?repo=@shop&base=base9&head=head9");
  });
});

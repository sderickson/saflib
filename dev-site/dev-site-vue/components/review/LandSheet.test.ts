import { describe, expect, it, onTestFinished, vi } from "vitest";
import { http, HttpResponse } from "msw";
import type { Landing } from "@saflib/dev-site-spec";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import { autoUnmountEachTest, mountTestApp } from "../../test-app.ts";
import { useLandSheet } from "../../land-sheet.ts";
import LandSheet from "./LandSheet.vue";
import ReviewLand from "./ReviewLand.vue";

type Step = NonNullable<Landing["step"]>;

const push: Step = {
  action: "push",
  repository: "acme/shop",
  branch: "topic-squashed",
  base: "main",
  commit: "abcdef0123456",
  commits: [{ hash: "abcdef0123456", subject: "Add tags" }],
  checks: [],
  pull_request: null,
};
const merge: Step = { ...push, action: "merge", checks: ["unit-tests"], pull_request: "https://github.com/acme/shop/pull/7" };

describe("LandSheet", () => {
  stubGlobals();
  autoUnmountEachTest();
  let landing: Landing;
  const asked: unknown[] = [];
  setupMockServer([
    http.get("*/api/landings", () => HttpResponse.json({ problem: null, landings: [landing] })),
    http.put("*/api/landings/confirm", async ({ request }) => {
      asked.push(await request.json());
      landing = { ...landing, step: null, log: "Pushing" };
      return HttpResponse.json({ landing });
    }),
  ]);
  // The sheet is outside the wrapper, in the page's body.
  const find = (name: string) => document.body.querySelector<HTMLElement>(`[data-test="${name}"]`);
  // A branch for each test, as what was closed is remembered.
  const mount = (branch: string, step: Step | null) => {
    asked.length = 0;
    landing = { repo: "@shop", branch, status: "running", step, log: "" };
    const wrapper = mountTestApp(LandSheet, { propsData: { subdomain: "test" } });
    onTestFinished(() => useLandSheet().close(landing));
    return wrapper;
  };

  it("comes up by itself with what pushing does, and goes ahead only when told to", async () => {
    mount("a", push);
    await vi.waitFor(() => expect(find("land-step")).not.toBeNull());
    const text = find("land-step")!.textContent;
    expect(text).toContain("1 of 2: Push the branch");
    expect(text).toContain("acme/shop");
    expect(text).toContain("abcdef012 Add tags");
    expect(find("land-checks")).toBeNull();
    expect(asked).toEqual([]);
    find("confirm-land")!.click();
    await vi.waitFor(() => expect(find("land")?.textContent).toContain("Pushing"));
    expect(find("land-step")).toBeNull();
    expect(asked).toEqual([{ repo: "@shop", branch: "a", action: "push", commit: push.commit }]);
  });

  it("shows what merging changes, and what CI said", async () => {
    mount("b", merge);
    await vi.waitFor(() => expect(find("confirm-land")?.textContent?.trim()).toBe("Merge into main"));
    expect(find("land-checks")!.textContent).toContain("abcdef012: unit-tests");
    expect(find("land-step")!.querySelector("a")!.href).toBe(merge.pull_request);
  });

  it("says what the GitHub token is for before 1Password asks", async () => {
    mount("s", { ...push, action: "sign-in", commits: [] });
    await vi.waitFor(() => expect(find("confirm-land")?.textContent?.trim()).toBe("Get the token"));
    expect(find("land-step")!.textContent).toMatch(/opens the pull request in acme\/shop.*1Password asks/s);
    expect(find("land-commits")).toBeNull();
  });

  it("warns about a merge CI didn't check", async () => {
    mount("c", { ...merge, checks: [] });
    await vi.waitFor(() => expect(find("land-checks")?.textContent).toContain("CI didn't check this"));
  });

  it("can be closed without an answer, and comes up again for the next step or when asked", async () => {
    const wrapper = mount("d", push);
    await vi.waitFor(() => expect(find("later-land")).not.toBeNull());
    find("later-land")!.click();
    const { pick } = useLandSheet();
    expect(pick([landing])).toBeNull();
    expect(asked).toEqual([]);
    expect(pick([{ ...landing, step: merge }])?.branch).toBe("d");

    const review = mountTestApp(ReviewLand, { propsData: { subdomain: "test", repo: "@shop", branch: "d" } });
    await vi.waitFor(() => expect(review.find('[data-test="land-next"]').exists()).toBe(true));
    await review.find('[data-test="land-next"]').trigger("click");
    expect(pick([landing])?.branch).toBe("d");
    expect(wrapper.exists()).toBe(true);
  });
});

import { describe, it, expect } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { mountTestApp } from "#test-app.ts";
import __TargetName__Page from "./__TargetName__Page.vue";
import { __target_name__ as strings } from "./__TargetName__.strings.ts";

describe("__TargetName__Page", () => {
  stubGlobals();

  // TODO: mock the page's requests (setupMockServer from @saflib/sdk/testing/mock)
  // and assert on what it renders and does.
  it("renders its title", () => {
    const wrapper = mountTestApp(__TargetName__Page);
    expect(wrapper.text()).toContain(strings.title);
  });
});

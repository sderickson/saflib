import { afterEach, describe, expect, it } from "vitest";
import { effectScope } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { configureSupport, useSupportContext } from "./support-context.ts";
import { collectSupportContext } from "#internal/collect-support-context.ts";

describe("collectSupportContext", () => {
  afterEach(() => configureSupport({}));

  it("collects the route and client defaults", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/records/:id", name: "record", component: {} }],
    });
    await router.push("/records/abc?tab=forms");
    configureSupport({ appVersion: "1.2.3" });
    const { defaults } = collectSupportContext(router.currentRoute.value);
    expect(defaults.route).toEqual({
      fullPath: "/records/abc?tab=forms",
      name: "record",
      params: { id: "abc" },
      query: { tab: "forms" },
    });
    expect(defaults).toMatchObject({ app_version: "1.2.3", time_zone: expect.any(String) });
    expect(defaults.viewport).toMatch(/^\d+x\d+$/);
  });

  it("merges app-wide then page values into product, dropping page values on unmount", () => {
    configureSupport({ collectContext: () => ({ plan: "pro", record_id: "app" }) });
    const scope = effectScope();
    scope.run(() => useSupportContext(() => ({ record_id: "page", when: () => 1 })));
    expect(collectSupportContext().product).toEqual({ plan: "pro", record_id: "page" });
    scope.stop();
    expect(collectSupportContext().product).toEqual({ plan: "pro", record_id: "app" });
  });

  it("replaces values that can't be serialized", () => {
    const cycle: Record<string, unknown> = {};
    cycle.self = cycle;
    configureSupport({ collectContext: () => cycle });
    expect(collectSupportContext().product).toEqual({ error: "context could not be serialized" });
  });
});

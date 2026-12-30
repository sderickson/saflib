import { mountWithPlugins } from "@saflib/vue/testing";
import { disableAutoUnmount, enableAutoUnmount, type ComponentMountingOptions } from "@vue/test-utils";
import { afterAll, afterEach } from "vitest";
import type { Component } from "vue";
import { router } from "./pages/test_router.ts";
import { dev_site_strings } from "./strings.ts";

export const mountTestApp = <C extends Component>(
  Component: C,
  options: ComponentMountingOptions<C> = {},
) => {
  return mountWithPlugins(Component, options, {
    router,
    i18nMessages: dev_site_strings,
  });
};

/**
 * Unmounts each test's wrappers after it, for the rest of the file (or the
 * `describe` it's called in), then turns that off again. test-utils allows
 * one `enableAutoUnmount` per module instance, and this suite's test files
 * share modules (`isolate: false`), so a bare call fails in whichever file
 * runs second in a worker.
 */
export function autoUnmountEachTest(): void {
  enableAutoUnmount(afterEach);
  afterAll(disableAutoUnmount);
}

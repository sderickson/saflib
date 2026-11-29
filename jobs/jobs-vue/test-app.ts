import { mountWithPlugins } from "@saflib/vue/testing";
import { jobs_vue_strings } from "./strings.ts";
import type { ComponentMountingOptions } from "@vue/test-utils";
import type { Component } from "vue";
import { router } from "#internal/pages/test_router.ts";

export const mountTestApp = <C extends Component>(
  Component: C,
  options: ComponentMountingOptions<C> = {},
) => {
  return mountWithPlugins(Component, options, {
    i18nMessages: jobs_vue_strings,
    router,
  });
};

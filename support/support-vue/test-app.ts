import { mountWithPlugins } from "@saflib/vue/testing";
import { support_vue_strings } from "./strings.ts";
import type { ComponentMountingOptions } from "@vue/test-utils";
import type { Component } from "vue";

/** Mount a page or component with the library's strings registered. */
export const mountTestApp = <C extends Component>(Component: C, options: ComponentMountingOptions<C> = {}) =>
  mountWithPlugins(Component, options, { i18nMessages: support_vue_strings });

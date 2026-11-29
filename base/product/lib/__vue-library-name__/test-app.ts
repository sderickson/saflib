import { mountWithPlugins } from "@saflib/vue/testing";
import { __vue_library_name___strings } from "./strings.ts";
import type { ComponentMountingOptions } from "@vue/test-utils";
import type { Component } from "vue";

/** Mount a page or component with the library's strings registered. */
export const mountTestApp = <C extends Component>(Component: C, options: ComponentMountingOptions<C> = {}) =>
  mountWithPlugins(Component, options, { i18nMessages: __vue_library_name___strings });

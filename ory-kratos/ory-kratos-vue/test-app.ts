import { mountWithPlugins } from "@saflib/vue/testing";
import { ory_kratos_vue_strings } from "./strings.ts";
import type { ComponentMountingOptions } from "@vue/test-utils";
import type { Component } from "vue";

export const mountTestApp = <C extends Component>(
  Component: C,
  options: ComponentMountingOptions<C> = {},
) => mountWithPlugins(Component, options, { i18nMessages: ory_kratos_vue_strings });

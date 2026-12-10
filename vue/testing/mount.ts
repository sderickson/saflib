import { h } from "vue";
import { createVuetify, type IconSet } from "vuetify";
import { aliases, mdi as mdiSvg } from "vuetify/iconsets/mdi-svg";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { mount, type ComponentMountingOptions } from "@vue/test-utils";
import type { Component, Plugin } from "vue";
import { createRouter, createMemoryHistory } from "vue-router";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { QueryClient } from "@tanstack/vue-query";
import { createI18n } from "vue-i18n";
import type { I18nMessages } from "#lib/strings.ts";

/**
 * Options for the `mountWithPlugins` function.
 */
export interface MountWithPluginsOptions {
  router?: Plugin;
  i18nMessages?: I18nMessages;
}

declare global {
  /** Set by the shared vitest setup: the icons a package's tests may render, or null when it keeps no `mdi-icons.ts`. */
  var __safTestMdiIcons: Record<string, string> | null | undefined;
}

/**
 * The SVG icon set the SPAs use, which fails on an `mdi-*` name the package's
 * icon maps don't have (the SPA would render nothing there).
 */
function checkedMdiIcons(known: Record<string, string>): IconSet {
  return {
    component: (props) => {
      const icon = props.icon;
      if (typeof icon === "string" && icon.startsWith("mdi-")) {
        if (!Object.hasOwn(known, icon)) {
          throw new Error(`Icon "${icon}" isn't registered: add it to the package's mdi-icons.ts (the SPA would show nothing).`);
        }
        return h(mdiSvg.component, { ...props, icon: known[icon] });
      }
      return h(mdiSvg.component, props);
    },
  };
}

/**
 * Mount a Vue component with plugins. Handles plugins like vuetify, router, and i18n. Uses `mount` under the hood.
 * In a package with an `mdi-icons.ts`, rendering an `mdi-*` icon that isn't in
 * it (or a dependency's) throws.
 */
export function mountWithPlugins(
  component: Component,
  options: ComponentMountingOptions<Component> = {},
  pluginOptions: MountWithPluginsOptions = {},
) {
  const known = globalThis.__safTestMdiIcons;
  const vuetify = createVuetify({
    components,
    directives,
    ...(known ? { icons: { defaultSet: "mdi", aliases, sets: { mdi: checkedMdiIcons(known) } } } : {}),
  });

  // To suppress warnings, provide your own router
  const router =
    pluginOptions.router ||
    createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: "/",
          component,
        },
      ],
    });

  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: { retry: false },
    },
  });

  const i18n = createI18n({
    locale: "en",
    legacy: false,
    messages: { en: pluginOptions.i18nMessages ?? {} },
  });

  return mount(component, {
    ...options,
    global: {
      plugins: [vuetify, router, [VueQueryPlugin, { queryClient }], i18n],
      ...(options.global || {}),
    },
  });
}

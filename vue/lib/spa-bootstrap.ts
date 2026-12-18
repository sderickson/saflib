import type { Component } from "vue";
import type { Router } from "vue-router";
import type { VuetifyOptions } from "vuetify";
import { setClientName } from "@saflib/links";
import { configureApiSubdomain } from "@saflib/sdk";
import {
  createVueApp,
  type CreateVueAppOptions,
} from "./app.ts";
import { configureAppDocumentTitle } from "./document-title.ts";
import type { I18nMessages } from "./strings.ts";
import type { AsyncPageErrorComponent } from "#internal/async-page-error.ts";

/** What {@link createSpaMain} sets up: the client, the router, strings and the app's look. */
interface CreateSpaMainOptions {
  /**
   * Passed to {@link setClientName}: the SPA's subdomain (e.g. `"app"`,
   * `"admin"`, or a satellite's `"admin.<name>"`).
   */
  clientName: string;
  /**
   * The product API's subdomain, for every library SDK (users, jobs, cron,
   * support, ops, ...): passed to `configureApiSubdomain` from
   * `@saflib/sdk`. Omit for `api` (`api.<domain>`); a satellite passes
   * `"api.<name>"`, a product serving its API elsewhere its subdomain.
   */
  apiSubdomain?: string;
  /**
   * Libraries whose requests go to another API, keyed by library: e.g.
   * `{ support: "accounts" }` files Help tickets with the product that keeps
   * every product's tickets. Passed to `configureApiSubdomain` too.
   */
  libraryApiSubdomains?: Record<string, string>;
  /** When set, updates `document.title` via {@link configureAppDocumentTitle}. */
  title?: string;
  spa: Component;
  createRouter: () => Router;
  strings: I18nMessages;
  asyncPageError?: AsyncPageErrorComponent;
  callback?: CreateVueAppOptions["callback"];
  vuetifyConfig?: VuetifyOptions;
  /** Runs after client name / title setup, before `createVueApp`. */
  beforeMount?: () => void;
}

/**
 * Standard SPA entry: client name → optional title → router → `createVueApp`.
 *
 * Side-effect CSS / font imports stay in the calling `main.ts`.
 */
export function createSpaMain(options: CreateSpaMainOptions): () => void {
  return () => {
    setClientName(options.clientName);
    if (options.apiSubdomain !== undefined || options.libraryApiSubdomains) {
      configureApiSubdomain(options.apiSubdomain ?? "api", options.libraryApiSubdomains);
    }
    if (options.title !== undefined) {
      configureAppDocumentTitle(options.title);
    }
    options.beforeMount?.();
    // Browser product events go to the product's API, like server-side ones.
    void import("#internal/src/server-product-events.ts").then(({ registerServerProductEventConnector }) => {
      registerServerProductEventConnector();
    });
    createVueApp(options.spa, {
      router: options.createRouter(),
      asyncPageError: options.asyncPageError,
      i18nMessages: options.strings,
      callback: options.callback,
      vuetifyConfig: options.vuetifyConfig,
    });
  };
}

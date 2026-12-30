import { createVueApp } from "@saflib/vue/lib/app";
import { configureAppDocumentTitle } from "@saflib/vue/lib/document-title";
import { setClientName } from "@saflib/links";
import type { VuetifyOptions } from "vuetify";
import DevSiteApp from "./DevSiteApp.vue";
import "vuetify/styles";
import { dev_site_strings } from "../strings.ts";
import { createDevSiteRouter } from "./router.ts";
import { devSiteVuetifyConfig } from "./vuetify-config.ts";

export type MountDevSiteAppOptions = {
  title?: string;
  vuetifyConfig?: VuetifyOptions;
};

/** Mount the dev-site SPA shell (router + Vuetify + nav chrome). */
export function mountDevSiteApp(options: MountDevSiteAppOptions = {}): void {
  const title = options.title ?? "Dev Site";
  setClientName("dev-site");
  configureAppDocumentTitle(title);
  const router = createDevSiteRouter();
  createVueApp(DevSiteApp, {
    router,
    i18nMessages: dev_site_strings,
    vuetifyConfig: options.vuetifyConfig ?? devSiteVuetifyConfig,
    callback: (app) => {
      app.provide("devSiteTitle", title);
    },
  });
}

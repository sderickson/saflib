import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
import Spa from "./AuthSpa.vue";
import "@saflib/base-clients-common/style-imports";
import { vuetifyConfig } from "@saflib/base-clients-common/vuetify-config";
import { createAuthRouter } from "./router.ts";
import { auth_strings } from "./strings.ts";
import { createSentryCallback } from "@saflib/vendors-sentry-client/createSentryCallback";
import "@saflib/base-clients-common/clients/events";

export const main = createSpaMain({
  clientName: "auth",
  title: "Base Auth",
  spa: Spa,
  createRouter: createAuthRouter,
  strings: auth_strings,
  callback: createSentryCallback({ source: "auth" }),
  vuetifyConfig,
});

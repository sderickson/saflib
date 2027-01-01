import { mountDevSiteApp } from "@saflib/dev-site-vue/app";

/** `npm run dev-site:try` sets the title, so it isn't taken for the real one. */
const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
mountDevSiteApp({ title: env?.VITE_DEV_SITE_TITLE ?? "Dev Site" });

import type { RouteLocationNormalizedLoaded } from "vue-router";
import { supportContextState, type SupportContextValues } from "./support-context-state.ts";

/** What a ticket carries: the library's defaults and the product's own values. */
export interface SupportContext {
  defaults: SupportContextValues;
  product: SupportContextValues;
}

/** Drop JSON-unsafe values (functions, cycles) so what's shown is exactly what's sent. */
function jsonSafe(values: SupportContextValues): SupportContextValues {
  try {
    return JSON.parse(JSON.stringify(values)) as SupportContextValues;
  } catch {
    return { error: "context could not be serialized" };
  }
}

/**
 * Collect the context a ticket would be filed with right now: the defaults
 * (route, app version, browser, viewport, locale, time zone) and the product's
 * values. The support dialog shows this object and sends it as is.
 */
export function collectSupportContext(route?: RouteLocationNormalizedLoaded): SupportContext {
  const { options, pageProviders } = supportContextState;
  const defaults: SupportContextValues = {};
  if (route) {
    defaults.route = {
      fullPath: route.fullPath,
      name: typeof route.name === "symbol" ? route.name.toString() : (route.name ?? null),
      params: route.params,
      query: route.query,
    };
  }
  if (options.appVersion) defaults.app_version = options.appVersion;
  if (typeof navigator !== "undefined") {
    defaults.user_agent = navigator.userAgent;
    defaults.locale = navigator.language;
  }
  if (typeof window !== "undefined") defaults.viewport = `${window.innerWidth}x${window.innerHeight}`;
  defaults.time_zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const product: SupportContextValues = { ...(options.collectContext?.() ?? {}) };
  for (const provider of pageProviders) Object.assign(product, provider());
  return { defaults: jsonSafe(defaults), product: jsonSafe(product) };
}

import { onScopeDispose, getCurrentScope } from "vue";
import type { RouteLocationNormalizedLoaded } from "vue-router";

/** A JSON object of context values. */
export type SupportContextValues = Record<string, unknown>;

/** What a ticket carries: the library's defaults and the product's own values. */
export interface SupportContext {
  defaults: SupportContextValues;
  product: SupportContextValues;
}

/** App-wide support settings; see {@link configureSupport}. */
export interface SupportOptions {
  /** Shown as `app_version` in the defaults, e.g. a build id or release tag. */
  appVersion?: string;
  /** Extra values the product attaches to every ticket, collected when the dialog opens. */
  collectContext?: () => SupportContextValues;
}

let options: SupportOptions = {};
const pageProviders = new Set<() => SupportContextValues>();

/**
 * Set the app-wide support options. Call once at startup, before the support
 * dialog can open. Calling again replaces them.
 */
export function configureSupport(next: SupportOptions): void {
  options = next;
}

/**
 * Attach values to tickets filed while the calling component is mounted, e.g.
 * the record a page shows: `useSupportContext(() => ({ record_id: id.value }))`.
 * The getter runs when the dialog opens; its keys are merged into `product`
 * after the app-wide ones, in mount order.
 */
export function useSupportContext(getter: () => SupportContextValues): void {
  pageProviders.add(getter);
  if (getCurrentScope()) onScopeDispose(() => pageProviders.delete(getter));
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

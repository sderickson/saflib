import { hasInjectionContext, inject, provide, type InjectionKey } from "vue";

/** Which ops API the components under a provider use. */
export interface OpsApi {
  /** Where the API is mounted on the page's own origin, e.g. `/api/ops/products/shop`; its routes (`/ops/...`) follow. */
  basePath: string;
  /** Only reads work there, so pages leave out their buttons. */
  readOnly: boolean;
}

const opsApiKey: InjectionKey<OpsApi> = Symbol("opsApi");

/**
 * Points the hooks used by a component's descendants at another ops API than
 * the product's own, for a site that shows several products. The query keys
 * are the same for every API, so give each its own query client too.
 */
export function provideOpsApi(api: OpsApi): void {
  provide(opsApiKey, api);
}

/** The ops API provided to this component; null for the product's own. */
export function useProvidedOpsApi(): OpsApi | null {
  return hasInjectionContext() ? inject(opsApiKey, null) : null;
}

/** Whether to leave out what changes something: this component's ops API only answers reads. */
export function useOpsReadOnly(): boolean {
  return useProvidedOpsApi()?.readOnly ?? false;
}

import { inject, type InjectionKey } from "vue";
import { useOpsSecurityScans } from "#internal/requests/queries.ts";

export function useSecurityScansLoader() {
  return { scansQuery: useOpsSecurityScans() };
}

export type SecurityScansLoader = ReturnType<typeof useSecurityScansLoader>;

export const securityScansLoaderKey: InjectionKey<SecurityScansLoader> = Symbol("opsSecurityScansLoader");

export function useSecurityScansPageLoader(): SecurityScansLoader {
  return inject(securityScansLoaderKey, null) ?? useSecurityScansLoader();
}

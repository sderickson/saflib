import { inject, type InjectionKey } from "vue";
import { useOpsHealth } from "@saflib/ops-sdk/requests/health/get";

/** Data the Health page needs before it renders (AsyncPage waits on it). */
export function useHealthLoader() {
  return { health: useOpsHealth() };
}
export type HealthLoader = ReturnType<typeof useHealthLoader>;

export const healthLoaderKey: InjectionKey<HealthLoader> = Symbol("opsHealthLoader");

/** The loader the Async component provided, or a fresh one (e.g. in tests). */
export function useHealthPageLoader(): HealthLoader {
  return inject(healthLoaderKey, null) ?? useHealthLoader();
}

import { inject, type InjectionKey } from "vue";
import { useOpsDigest } from "@saflib/ops-sdk/requests/digest/get";

/** Data the AnalyticsTrends page needs before it renders (AsyncPage waits on it). */
export function useAnalyticsTrendsLoader() {
  return { digest: useOpsDigest() };
}
export type AnalyticsTrendsLoader = ReturnType<typeof useAnalyticsTrendsLoader>;

export const analyticsTrendsLoaderKey: InjectionKey<AnalyticsTrendsLoader> = Symbol("opsAnalyticsTrendsLoader");

/** The loader the Async component provided, or a fresh one (e.g. in tests). */
export function useAnalyticsTrendsPageLoader(): AnalyticsTrendsLoader {
  return inject(analyticsTrendsLoaderKey, null) ?? useAnalyticsTrendsLoader();
}

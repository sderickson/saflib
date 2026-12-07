import { inject, type InjectionKey } from "vue";
import { useOpsDeploys } from "@saflib/ops-sdk/requests/deploys/list";

/** Data the Build page needs before it renders (AsyncPage waits on it). */
export function useBuildLoader() {
  return { deploysQuery: useOpsDeploys(30) };
}
export type BuildLoader = ReturnType<typeof useBuildLoader>;

export const buildLoaderKey: InjectionKey<BuildLoader> = Symbol("opsBuildLoader");

/** The loader the Async component provided, or a fresh one (e.g. in tests). */
export function useBuildPageLoader(): BuildLoader {
  return inject(buildLoaderKey, null) ?? useBuildLoader();
}

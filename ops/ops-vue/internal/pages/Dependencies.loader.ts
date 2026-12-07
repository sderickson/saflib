import { inject, type InjectionKey } from "vue";
import { useOpsDependencies } from "@saflib/ops-sdk/requests/dependencies/get";

export function useDependenciesLoader() {
  return { dependenciesQuery: useOpsDependencies() };
}

export type DependenciesLoader = ReturnType<typeof useDependenciesLoader>;

export const dependenciesLoaderKey: InjectionKey<DependenciesLoader> = Symbol("opsDependenciesLoader");

export function useDependenciesPageLoader(): DependenciesLoader {
  return inject(dependenciesLoaderKey, null) ?? useDependenciesLoader();
}

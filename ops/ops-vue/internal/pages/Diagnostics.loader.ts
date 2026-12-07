import { inject, type InjectionKey } from "vue";
import { useOpsDiagnostics } from "@saflib/ops-sdk/requests/diagnostics/list";

/** Data the Diagnostics page needs before it renders (AsyncPage waits on it). */
export function useDiagnosticsLoader() {
  return { list: useOpsDiagnostics() };
}
export type DiagnosticsLoader = ReturnType<typeof useDiagnosticsLoader>;

export const diagnosticsLoaderKey: InjectionKey<DiagnosticsLoader> = Symbol("opsDiagnosticsLoader");

/** The loader the Async component provided, or a fresh one (e.g. in tests). */
export function useDiagnosticsPageLoader(): DiagnosticsLoader {
  return inject(diagnosticsLoaderKey, null) ?? useDiagnosticsLoader();
}

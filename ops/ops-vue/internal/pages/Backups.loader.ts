import { inject, type InjectionKey } from "vue";
import { useOpsBackups } from "@saflib/ops-sdk/requests/backups/list";

/** Data the Backups page needs before it renders (AsyncPage waits on it). */
export function useBackupsLoader() {
  return { backupsQuery: useOpsBackups() };
}
export type BackupsLoader = ReturnType<typeof useBackupsLoader>;

export const backupsLoaderKey: InjectionKey<BackupsLoader> = Symbol("opsBackupsLoader");

/** The loader the Async component provided, or a fresh one (e.g. in tests). */
export function useBackupsPageLoader(): BackupsLoader {
  return inject(backupsLoaderKey, null) ?? useBackupsLoader();
}

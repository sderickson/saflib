import { onScopeDispose, getCurrentScope } from "vue";
import {
  supportContextState,
  type SupportContextValues,
  type SupportOptions,
} from "#internal/support-context-state.ts";

/**
 * Set the app-wide support options: `appVersion` (shown as `app_version`)
 * and `collectContext`, values attached to every ticket. Call once at
 * startup, before the support dialog can open. Calling again replaces them.
 */
export function configureSupport(next: SupportOptions): void {
  supportContextState.options = next;
}

/**
 * Attach values to tickets filed while the calling component is mounted, e.g.
 * the record a page shows: `useSupportContext(() => ({ record_id: id.value }))`.
 * The getter runs when the dialog opens; its keys are merged into `product`
 * after the app-wide ones, in mount order.
 */
export function useSupportContext(getter: () => SupportContextValues): void {
  supportContextState.pageProviders.add(getter);
  if (getCurrentScope()) onScopeDispose(() => supportContextState.pageProviders.delete(getter));
}

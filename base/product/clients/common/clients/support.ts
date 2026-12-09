import { configureSupport } from "@saflib/support-vue/composables/support-context";
import { getDeploymentName } from "@saflib/vue/lib/wip-env";

/**
 * App-wide context for support tickets filed from the Help dialog. Import
 * once from each SPA that shows it (`showSupport` on the layout); pages add
 * their own with `useSupportContext`.
 */
configureSupport({
  collectContext: () => ({ deployment: getDeploymentName() ?? null }),
});

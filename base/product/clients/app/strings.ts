import { base_common_strings } from "@saflib/base-clients-common/strings";
import { support_vue_strings } from "@saflib/support-vue/strings";
import { home } from "./pages/home/Home.strings.ts";

// BEGIN WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component

// END WORKFLOW AREA

/** Every string the app SPA shows, its own and its libraries', for i18n. */
export const app_strings = {
  ...base_common_strings,
  // The Help dialog in the layout.
  ...support_vue_strings,
  home,
  // BEGIN WORKFLOW AREA string-object FOR vue/add-view sdk/add-component
  // END WORKFLOW AREA
};

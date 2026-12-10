import { base_common_strings } from "@saflib/base-clients-common/strings";
import { audit_vue_strings } from "@saflib/audit-vue/strings";
import { cron_vue_strings } from "@saflib/cron-vue/strings";
import { email_vue_strings } from "@saflib/email-vue/strings";
import { jobs_vue_strings } from "@saflib/jobs-vue/strings";
import { ops_vue_strings } from "@saflib/ops-vue/strings";
import { ory_kratos_vue_strings } from "@saflib/ory-kratos-vue/strings";
import { support_vue_strings } from "@saflib/support-vue/strings";
import { saflib_vue_component_strings } from "@saflib/vue/components/strings";
import { home } from "./pages/home/Home.strings.ts";

// BEGIN WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component

// END WORKFLOW AREA

/** Every string the admin SPA shows, its own and its libraries', for i18n. */
export const admin_strings = {
  ...base_common_strings,
  // The admin libraries' copy, so their pages translate with this SPA.
  ...saflib_vue_component_strings,
  ...ops_vue_strings,
  ...jobs_vue_strings,
  ...cron_vue_strings,
  ...email_vue_strings,
  ...audit_vue_strings,
  ...ory_kratos_vue_strings,
  ...support_vue_strings,
  home,
  // BEGIN WORKFLOW AREA string-object FOR vue/add-view sdk/add-component

  // END WORKFLOW AREA
};

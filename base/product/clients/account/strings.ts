import { auth_strings as kratos_auth_strings } from "@saflib/ory-kratos-spa/strings";
import { base_common_strings } from "@saflib/base-clients-common/strings";
import {
  profile,
  profile_form,
  profile_intro,
} from "./pages/profile/Profile.strings.ts";
import { home } from "./pages/home/Home.strings.ts";
import { home_nav_list } from "./pages/home/HomeNavList.strings.ts";
import { account_settings_section } from "./pages/account-settings/AccountSettingsSection.strings.ts";
import { verify_email } from "./pages/email-verification/VerifyEmail.strings.ts";
import { marketing_unsubscribe } from "./pages/marketing-unsubscribe/MarketingUnsubscribe.strings.ts";
import { support_vue_strings } from "@saflib/support-vue/strings";

// BEGIN WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component

// END WORKFLOW AREA

/** Every string the account SPA shows, its own and its libraries', for i18n. */
export const account_strings = {
  ...base_common_strings,
  ...kratos_auth_strings,
  ...support_vue_strings,
  profile,
  profile_intro,
  profile_form,
  home,
  home_nav_list,
  account_settings_section,
  verify_email,
  marketing_unsubscribe,
  // BEGIN WORKFLOW AREA string-object FOR vue/add-view sdk/add-component
  // END WORKFLOW AREA
};

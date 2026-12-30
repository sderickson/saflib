import { ops_vue_strings } from "@saflib/ops-vue/strings";
import { ory_kratos_vue_strings } from "@saflib/ory-kratos-vue/strings";
import { saflib_vue_component_strings } from "@saflib/vue/components/strings";

/** Copy of the library pages the dev site shows. Its own pages are English only. */
export const dev_site_strings = {
  ...saflib_vue_component_strings,
  ...ops_vue_strings,
  ...ory_kratos_vue_strings,
};

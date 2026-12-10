<template>
  <v-list class="pa-0 bg-transparent" density="compact" nav>
    <v-list-item
      v-for="item in items"
      :key="item.id"
      :title="t(titleForItem(item.id))"
      rounded="lg"
      v-bind="item.linkProps"
    >
      <template v-if="badges?.[item.id]" #append>
        <v-badge :content="badges[item.id]" color="primary" inline :data-test="`account-nav-badge-${item.id}`" />
      </template>
    </v-list-item>
  </v-list>
</template>

<script setup lang="ts">
import type { AccountHomeNavItem, AccountHomeNavItemId } from "./Home.logic.ts";
import { home_nav_list as strings } from "./HomeNavList.strings.ts";
import { useReverseT } from "@saflib/base-account-spa/i18n";

defineProps<{
  items: AccountHomeNavItem[];
  /** A count to show beside an item (e.g. unread support replies); zero or missing shows nothing. */
  badges?: Partial<Record<AccountHomeNavItemId, number>>;
}>();

const { t } = useReverseT();

const titleById: Record<AccountHomeNavItemId, string> = {
  profile: strings.profile_link,
  email: strings.email_link,
  password: strings.password_link,
  mfa: strings.mfa_link,
  sessions: strings.sessions_link,
  support: strings.support_link,
};

function titleForItem(id: AccountHomeNavItemId): string {
  return titleById[id];
}
</script>

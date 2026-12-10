<template>
  <!-- Events are rendered here for playwright tests to assert on -->
  <pre class="d-none" data-testid="events">{{ events }}</pre>

  <BaseLayout
    :require-auth="requireAuth"
    :sidebar-links="sidebarLinks"
    :dev-sidebar-links="devSidebarLinks"
    :show-support="showSupport"
  >
    <slot />
  </BaseLayout>

  <SnackbarQueue />
</template>

<script setup lang="ts">
import BaseLayout from "./BaseLayout.vue";
import { events } from "@saflib/vue/lib/events";
import SnackbarQueue from "@saflib/vue/components/SnackbarQueue.vue";
import { type Link } from "@saflib/links";

type SidebarLink = Link & { name: string };

defineProps<{
  requireAuth?: boolean;
  sidebarLinks?: SidebarLink[];
  devSidebarLinks?: SidebarLink[];
  /** Show "Help" (the support dialog) when signed in. */
  showSupport?: boolean;
}>();
</script>

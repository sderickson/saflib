<template>
  <AsyncPage :loader="useSupportTicketLoader" :page-component="SupportTicketPage" :page-props="{ listLink }" />
</template>

<script setup lang="ts">
/**
 * One of the user's support requests, for the account app: the thread with
 * support's replies, a reply box, close or reopen, the email-updates switch,
 * and the context it was sent with. Route it at `<support path>/:id`; it
 * reads the ticket id from the route's `id` param. Another user's ticket is
 * a 404.
 */
import { defineAsyncComponent } from "vue";
import type { RouteLocationRaw } from "vue-router";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { useSupportTicketLoader } from "#internal/pages/SupportTicket.loader.ts";
import { support_ticket as strings } from "#internal/pages/SupportTicket.strings.ts";

defineProps<{
  /** Where "All requests" goes; defaults to the parent of this page's path. */
  listLink?: RouteLocationRaw;
}>();

useAsyncPageDocumentTitle(strings.documentTitle);

const SupportTicketPage = defineAsyncComponent(() => import("#internal/pages/SupportTicketPage.vue"));
</script>

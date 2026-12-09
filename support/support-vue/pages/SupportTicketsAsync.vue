<template>
  <AsyncPage :loader="useSupportTicketsLoader" :page-component="SupportTicketsPage" :page-props="{ ticketLink }" />
</template>

<script setup lang="ts">
/**
 * The user's support requests, for the account app: each request's status,
 * linking to its page, and a "New request" button that opens the support
 * dialog. Route it at the account app's support path, with the ticket page
 * (`SupportTicketAsync.vue`) at `<path>/:id`.
 */
import { defineAsyncComponent } from "vue";
import type { RouteLocationRaw } from "vue-router";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { useSupportTicketsLoader } from "#internal/pages/SupportTickets.loader.ts";
import { support_tickets as strings } from "#internal/pages/SupportTickets.strings.ts";

defineProps<{
  /** Where a ticket's page is; defaults to `<this page's path>/<id>`. */
  ticketLink?: (id: string) => RouteLocationRaw;
}>();

useAsyncPageDocumentTitle(strings.documentTitle);

const SupportTicketsPage = defineAsyncComponent(() => import("#internal/pages/SupportTicketsPage.vue"));
</script>

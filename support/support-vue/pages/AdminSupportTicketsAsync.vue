<template>
  <AsyncPage :loader="useAdminSupportTicketsLoader" :page-component="AdminSupportTicketsPage" :page-props="{ ticketLink }" />
</template>

<script setup lang="ts">
/**
 * The admin support inbox: tickets by status (waiting on staff first, the
 * longest wait on top) and assignee (anyone, me, unassigned), with who filed
 * each, its assignee and drafts waiting for review. Route it in the admin
 * app with the ticket page (`AdminSupportTicketAsync.vue`) at `<path>/:id`.
 */
import { defineAsyncComponent } from "vue";
import type { RouteLocationRaw } from "vue-router";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { useAdminSupportTicketsLoader } from "#internal/pages/AdminSupportTickets.loader.ts";
import { admin_support_tickets as strings } from "#internal/pages/AdminSupportTickets.strings.ts";

defineProps<{
  /** Where a ticket's admin page is; defaults to `<this page's path>/<id>`. */
  ticketLink?: (id: string) => RouteLocationRaw;
}>();

useAsyncPageDocumentTitle(strings.documentTitle);

const AdminSupportTicketsPage = defineAsyncComponent(() => import("#internal/pages/AdminSupportTicketsPage.vue"));
</script>

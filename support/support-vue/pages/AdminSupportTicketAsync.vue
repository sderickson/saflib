<template>
  <AsyncPage :loader="useAdminSupportTicketLoader" :page-component="AdminSupportTicketPage" :page-props="{ listLink }" />
</template>

<script setup lang="ts">
/**
 * One support ticket for site admins: the thread with staff notes in order
 * (agents' notes under their ops token's name), drafts to edit and send or
 * discard, a reply box (with what happens next: wait for the user, keep it
 * open, or close it), a staff note box, and the details panel: who filed
 * it, assignee (any site admin), status, email updates and the context it
 * was sent with. Route it at `<inbox path>/:id`.
 */
import { defineAsyncComponent } from "vue";
import type { RouteLocationRaw } from "vue-router";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { useAdminSupportTicketLoader } from "#internal/pages/AdminSupportTicket.loader.ts";
import { admin_support_ticket as strings } from "#internal/pages/AdminSupportTicket.strings.ts";

defineProps<{
  /** Where "All tickets" goes; defaults to the parent of this page's path. */
  listLink?: RouteLocationRaw;
}>();

useAsyncPageDocumentTitle(strings.documentTitle);

const AdminSupportTicketPage = defineAsyncComponent(() => import("#internal/pages/AdminSupportTicketPage.vue"));
</script>

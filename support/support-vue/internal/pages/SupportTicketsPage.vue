<template>
  <ContentWidth variant="full">
    <div class="d-flex align-center mb-2">
      <h1 class="text-h5">{{ t(strings.title) }}</h1>
      <v-spacer />
      <v-btn color="primary" data-test="support-new" @click="dialogOpen = true">{{ t(strings.new_request) }}</v-btn>
    </div>
    <p class="text-body-2 mb-4">{{ t(strings.intro) }}</p>
    <p v-if="!tickets.length" class="text-medium-emphasis" data-test="support-empty">{{ t(strings.empty) }}</p>
    <v-list v-else lines="two" border rounded>
      <v-list-item
        v-for="ticket in tickets"
        :key="ticket.id"
        :to="linkTo(ticket.id)"
        :data-test="`support-ticket-${ticket.id}`"
      >
        <v-list-item-title :class="{ 'font-weight-bold': ticket.unread }">{{ ticket.subject }}</v-list-item-title>
        <v-list-item-subtitle>{{ t(strings.updated, { when: formatShortDateTime(ticket.updated_at) }) }}</v-list-item-subtitle>
        <template #append>
          <v-chip v-if="ticket.unread" size="small" color="primary" variant="flat" class="mr-2" data-test="support-unread">
            {{ t(strings.new_reply) }}
          </v-chip>
          <v-chip size="small" :color="statusColor(ticket.status)">{{ t(strings.status[ticket.status]) }}</v-chip>
        </template>
      </v-list-item>
    </v-list>
    <SupportDialog v-model="dialogOpen" :ticket-link="linkTo" />
  </ContentWidth>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, type RouteLocationRaw } from "vue-router";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import { useReverseT } from "#i18n.ts";
import SupportDialog from "#components/SupportDialog.vue";
import { useSupportTicketsLoader } from "./SupportTickets.loader.ts";
import { support_tickets as strings } from "./SupportTickets.strings.ts";
import { statusColor } from "./support-status.ts";

const props = defineProps<{
  /** Where a ticket's page is; defaults to `<this page's path>/<id>`. */
  ticketLink?: (id: string) => RouteLocationRaw;
}>();

const { t } = useReverseT();
const route = useRoute();
const dialogOpen = ref(false);

// The Async wrapper only renders this page once the loader's queries have loaded.
const { ticketsQuery } = useSupportTicketsLoader();
const tickets = computed(() => ticketsQuery.data.value?.tickets ?? []);

const linkTo = (id: string): RouteLocationRaw =>
  props.ticketLink ? props.ticketLink(id) : `${route.path.replace(/\/$/, "")}/${id}`;
</script>

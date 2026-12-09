<template>
  <ContentWidth variant="full">
    <v-btn variant="text" :to="backLink" prepend-icon="mdi-arrow-left" class="mb-2 px-0">{{ t(strings.back) }}</v-btn>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h5">{{ ticket.subject }}</h1>
      <v-chip size="small" class="ml-3" :color="statusColor(ticket.status)" data-test="support-status">
        {{ t(listStrings.status[ticket.status]) }}
      </v-chip>
    </div>

    <v-card v-for="message in messages" :key="message.id" variant="tonal" class="mb-3" :data-test="`support-message-${message.id}`"
      :color="message.author_kind === 'staff' ? 'primary' : undefined">
      <v-card-subtitle class="pt-3">
        {{ message.author_kind === "staff" ? t(strings.support) : t(strings.you) }} · {{ formatShortDateTime(message.created_at) }}
      </v-card-subtitle>
      <v-card-text style="white-space: pre-wrap">{{ message.body }}</v-card-text>
    </v-card>

    <v-alert v-if="ticket.status === 'closed'" type="info" variant="tonal" density="compact" class="mb-3">{{ t(strings.closed_note) }}</v-alert>
    <v-alert v-else-if="ticket.status === 'waiting_on_user'" type="info" variant="tonal" density="compact" class="mb-3">
      {{ t(strings.waiting_note) }}
    </v-alert>

    <v-textarea v-model="reply" :label="t(strings.reply_label)" auto-grow rows="3" maxlength="10000" data-test="support-reply" />
    <div class="d-flex align-center flex-wrap ga-2">
      <v-btn color="primary" :disabled="!reply.trim()" :loading="replyMutation.isPending.value" data-test="support-send" @click="sendReply">
        {{ t(strings.send) }}
      </v-btn>
      <v-btn v-if="ticket.status !== 'closed'" variant="text" :loading="updateMutation.isPending.value" data-test="support-close"
        @click="setStatus('closed')">{{ t(strings.close) }}</v-btn>
      <v-btn v-else variant="text" :loading="updateMutation.isPending.value" data-test="support-reopen" @click="setStatus('open')">
        {{ t(strings.reopen) }}
      </v-btn>
      <v-spacer />
      <v-switch :model-value="ticket.email_updates" :label="t(strings.email_updates)" hide-details color="primary" density="compact"
        data-test="support-email-toggle" @update:model-value="setEmailUpdates(!!$event)" />
    </div>

    <v-expansion-panels class="mt-6">
      <v-expansion-panel>
        <v-expansion-panel-title>{{ t(strings.context_heading) }}</v-expansion-panel-title>
        <v-expansion-panel-text><SupportContextView :context="context" /></v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </ContentWidth>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, type RouteLocationRaw } from "vue-router";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import { useReplySupportTicket } from "@saflib/support-sdk/requests/support/reply";
import { useUpdateSupportTicket } from "@saflib/support-sdk/requests/support/update-ticket";
import { useReverseT } from "#i18n.ts";
import SupportContextView from "#internal/components/SupportContextView.vue";
import { useSupportTicketLoader } from "./SupportTicket.loader.ts";
import { support_ticket as strings } from "./SupportTicket.strings.ts";
import { support_tickets as listStrings } from "./SupportTickets.strings.ts";
import { statusColor } from "./support-status.ts";

const props = defineProps<{
  /** Where "All requests" goes; defaults to this page's parent path. */
  listLink?: RouteLocationRaw;
}>();

const { t } = useReverseT();
const route = useRoute();

// The Async wrapper only renders this page once the loader's queries have loaded.
const { ticketQuery } = useSupportTicketLoader();
const data = computed(() => ticketQuery.data.value!);
const ticket = computed(() => data.value.ticket);
const messages = computed(() => data.value.messages);
const context = computed(() => data.value.context);

const backLink = computed(() => props.listLink ?? route.path.replace(/\/[^/]+\/?$/, "") ?? "/");

const replyMutation = useReplySupportTicket();
const updateMutation = useUpdateSupportTicket();
const reply = ref("");

async function sendReply() {
  await replyMutation.mutateAsync({ id: ticket.value.id, body: reply.value.trim() });
  reply.value = "";
}

function setStatus(status: "open" | "closed") {
  updateMutation.mutate({ id: ticket.value.id, status });
}

function setEmailUpdates(email_updates: boolean) {
  updateMutation.mutate({ id: ticket.value.id, email_updates });
}
</script>

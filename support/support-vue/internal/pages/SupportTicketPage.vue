<template>
  <div class="support-thread mx-auto">
    <v-btn variant="text" size="small" :to="backLink" prepend-icon="mdi-arrow-left" class="mb-3 px-1">{{ t(strings.back) }}</v-btn>

    <div class="d-flex align-center ga-3 mb-6">
      <div class="flex-grow-1" style="min-width: 0">
        <h1 class="text-h6 mb-1">{{ ticket.subject }}</h1>
        <div class="d-flex align-center ga-2 text-body-2 text-medium-emphasis">
          <v-chip size="x-small" label :color="statusColor(ticket.status)" data-test="support-status">
            {{ t(listStrings.status[ticket.status]) }}
          </v-chip>
          <span>{{ t(strings.opened, { when: formatShortDateTime(ticket.created_at) }) }}</span>
        </div>
      </div>
      <v-menu location="bottom end" :close-on-content-click="false">
        <template #activator="{ props: menuProps }">
          <v-btn v-bind="menuProps" icon="mdi-cog-outline" variant="text" size="small" :aria-label="t(strings.settings)" data-test="support-settings" />
        </template>
        <v-list density="compact" min-width="260">
          <v-list-item>
            <v-switch :model-value="ticket.email_updates" :label="t(strings.email_updates)" hide-details color="primary" density="compact"
              data-test="support-email-toggle" @update:model-value="setEmailUpdates(!!$event)" />
          </v-list-item>
          <v-divider class="my-1" />
          <v-list-item v-if="ticket.status !== 'closed'" prepend-icon="mdi-check-circle-outline" :title="t(strings.close)" data-test="support-close"
            @click="setStatus('closed')" />
          <v-list-item v-else prepend-icon="mdi-restore" :title="t(strings.reopen)" data-test="support-reopen" @click="setStatus('open')" />
        </v-list>
      </v-menu>
    </div>

    <div class="d-flex flex-column ga-4 mb-6">
      <div v-for="message in messages" :key="message.id" class="d-flex flex-column"
        :class="message.author_kind === 'staff' ? 'align-start' : 'align-end'" :data-test="`support-message-${message.id}`">
        <div class="text-caption text-medium-emphasis mb-1 px-1">
          {{ message.author_kind === "staff" ? t(strings.support) : t(strings.you) }} · {{ formatShortDateTime(message.created_at) }}
        </div>
        <div class="support-bubble" :class="message.author_kind === 'staff' ? 'support-bubble--staff' : 'support-bubble--user'">
          <div class="text-body-2" style="white-space: pre-wrap">{{ message.body }}</div>
          <SupportAttachments v-if="message.attachments.length" class="mt-3" :attachments="message.attachments"
            :url="(id) => supportAttachmentUrl(ticket.id, id)" />
        </div>
      </div>
    </div>

    <p v-if="ticket.status === 'closed'" class="text-body-2 text-medium-emphasis mb-2">{{ t(strings.closed_note) }}</p>
    <p v-else-if="ticket.status === 'waiting_on_user'" class="text-body-2 text-medium-emphasis mb-2">{{ t(strings.waiting_note) }}</p>

    <v-sheet border rounded="lg" class="support-composer">
      <v-textarea v-model="reply" :placeholder="t(strings.reply_label)" auto-grow rows="2" max-rows="12" maxlength="10000" variant="plain"
        hide-details class="px-4 pt-1" data-test="support-reply" />
      <div v-if="files.length" class="d-flex flex-wrap ga-2 px-3 pb-1">
        <v-chip v-for="(file, i) in files" :key="i" size="small" closable prepend-icon="mdi-paperclip" @click:close="removeFile(i)">
          {{ file.name }}
        </v-chip>
      </div>
      <div class="d-flex align-center px-2 pb-2">
        <v-btn icon="mdi-paperclip" variant="text" size="small" :aria-label="t(attachmentStrings.pick)" data-test="support-attach"
          @click="fileInput?.click()" />
        <input ref="fileInput" type="file" multiple :accept="ATTACHMENT_TYPES.join(',')" hidden data-test="support-files" @change="addFiles" />
        <span v-if="fileProblem" class="text-caption text-error ml-1">{{ t(fileProblem) }}</span>
        <v-spacer />
        <v-btn color="primary" variant="flat" size="small" append-icon="mdi-send" :disabled="!reply.trim() || !!fileProblem"
          :loading="replyMutation.isPending.value || attachMutation.isPending.value" data-test="support-send" @click="sendReply">
          {{ t(strings.send) }}
        </v-btn>
      </div>
    </v-sheet>
    <v-alert v-if="uploadFailed" type="warning" variant="tonal" density="compact" class="mt-3" data-test="support-upload-failed">
      {{ t(attachmentStrings.upload_failed) }}
    </v-alert>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, type RouteLocationRaw } from "vue-router";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import { useReplySupportTicket } from "@saflib/support-sdk/requests/support/reply";
import { useUpdateSupportTicket } from "@saflib/support-sdk/requests/support/update-ticket";
import { useAttachSupportFiles } from "@saflib/support-sdk/requests/support/attach";
import { supportAttachmentUrl } from "@saflib/support-sdk/requests/support/get-attachment";
import { useReverseT } from "#i18n.ts";
import SupportAttachments from "#internal/components/SupportAttachments.vue";
import { ATTACHMENT_TYPES, attachmentProblem } from "#internal/components/attachment-limits.ts";
import { support_attachments as attachmentStrings } from "#internal/components/SupportAttachments.strings.ts";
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

const backLink = computed(() => props.listLink ?? route.path.replace(/\/[^/]+\/?$/, "") ?? "/");

const replyMutation = useReplySupportTicket();
const updateMutation = useUpdateSupportTicket();
const attachMutation = useAttachSupportFiles();
const reply = ref("");
const files = ref<File[]>([]);
const uploadFailed = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const fileProblem = computed(() => attachmentProblem(files.value));

function addFiles(event: Event) {
  const input = event.target as HTMLInputElement;
  files.value = [...files.value, ...Array.from(input.files ?? [])];
  input.value = "";
}

function removeFile(index: number) {
  files.value = files.value.filter((_, i) => i !== index);
}

async function sendReply() {
  uploadFailed.value = false;
  const sent = await replyMutation.mutateAsync({ id: ticket.value.id, body: reply.value.trim() });
  reply.value = "";
  if (files.value.length) {
    // The reply is in either way; a failed upload is a warning.
    await attachMutation
      .mutateAsync({ ticketId: ticket.value.id, messageId: sent.message.id, files: files.value })
      .catch(() => (uploadFailed.value = true));
    files.value = [];
  }
}

function setStatus(status: "open" | "closed") {
  updateMutation.mutate({ id: ticket.value.id, status });
}

function setEmailUpdates(email_updates: boolean) {
  updateMutation.mutate({ id: ticket.value.id, email_updates });
}
</script>

<style scoped>
.support-thread {
  width: 100%;
  max-width: 760px;
}
.support-bubble {
  max-width: min(600px, 85%);
  padding: 10px 14px;
  border-radius: 16px;
}
.support-bubble--user {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  border-bottom-right-radius: 4px;
}
.support-bubble--staff {
  background: rgba(var(--v-theme-on-surface), 0.06);
  border-bottom-left-radius: 4px;
}
.support-composer:focus-within {
  border-color: rgb(var(--v-theme-primary)) !important;
}
</style>

<template>
  <ContentWidth variant="full">
    <v-btn variant="text" :to="backLink" prepend-icon="mdi-arrow-left" class="mb-2 px-0">{{ t(strings.back) }}</v-btn>
    <div class="d-flex align-center mb-4">
      <AdminPageTitle>{{ ticket.subject }}</AdminPageTitle>
      <v-chip size="small" class="ml-3" :color="statusColor(ticket.status)" data-test="support-status">
        {{ t(listStrings.statuses[ticket.status]) }}
      </v-chip>
    </div>

    <v-row>
      <v-col cols="12" md="8">
        <template v-for="entry in timeline" :key="entry.key">
          <v-card v-if="entry.kind === 'message'" variant="tonal" class="mb-3" :color="entry.message.author_kind === 'staff' ? 'primary' : undefined"
            :data-test="`support-message-${entry.message.id}`">
            <v-card-subtitle class="pt-3 d-flex align-center ga-2">
              <UserRef :id="entry.message.author_user_id" variant="compact" />
              <span v-if="entry.message.author_kind === 'staff'">· {{ t(strings.staff) }}</span>
              <span>· {{ formatShortDateTime(entry.message.created_at) }}</span>
            </v-card-subtitle>
            <v-card-text style="white-space: pre-wrap">{{ entry.message.body }}</v-card-text>
            <v-card-text v-if="entry.message.attachments.length" class="pt-0">
              <SupportAttachments :attachments="entry.message.attachments" :url="(id) => adminSupportAttachmentUrl(ticket.id, id)" />
            </v-card-text>
          </v-card>
          <v-card v-else variant="outlined" color="warning" class="mb-3" :data-test="`support-note-${entry.note.id}`">
            <v-card-subtitle class="pt-3 d-flex align-center ga-2">
              <strong>{{ t(strings.note) }}</strong>
              <SupportAuthor :author="entry.note.author" :agent-label="t(strings.agent)" />
              <span>· {{ formatShortDateTime(entry.note.created_at) }}</span>
            </v-card-subtitle>
            <v-card-text style="white-space: pre-wrap" class="text-high-emphasis">{{ entry.note.body }}</v-card-text>
          </v-card>
        </template>

        <template v-if="pendingDrafts.length">
          <h2 class="text-h6 mt-6 mb-2">{{ t(strings.drafts_heading) }}</h2>
          <v-card v-for="draft in pendingDrafts" :key="draft.id" variant="outlined" class="mb-3" :data-test="`support-draft-${draft.id}`">
            <v-card-subtitle class="pt-3 d-flex align-center ga-2">
              {{ t(strings.draft_by) }} <SupportAuthor :author="draft.author" :agent-label="t(strings.agent)" />
              <span>· {{ formatShortDateTime(draft.created_at) }}</span>
            </v-card-subtitle>
            <v-card-text>
              <div style="white-space: pre-wrap">{{ draft.body }}</div>
              <div v-if="draft.notes" class="mt-3 text-body-2">
                <strong>{{ t(strings.draft_notes) }}:</strong>
                <span style="white-space: pre-wrap">{{ draft.notes }}</span>
              </div>
            </v-card-text>
            <v-card-actions>
              <v-btn color="primary" variant="tonal" data-test="support-use-draft" @click="editDraft(draft.id, draft.body)">{{ t(strings.use_draft) }}</v-btn>
              <v-btn variant="text" :loading="discardMutation.isPending.value" data-test="support-discard-draft"
                @click="discardMutation.mutate({ id: ticket.id, draftId: draft.id })">{{ t(strings.discard_draft) }}</v-btn>
            </v-card-actions>
          </v-card>
        </template>

        <AdminPanel :title="t(strings.reply_heading)" padded class="mt-6">
          <v-alert v-if="draftId" type="info" variant="tonal" density="compact" class="mb-3">
            {{ t(strings.from_draft) }}
            <template #append><v-btn size="small" variant="text" @click="clearDraft">{{ t(strings.clear_draft) }}</v-btn></template>
          </v-alert>
          <v-textarea v-model="reply" :label="t(strings.reply_label)" auto-grow rows="4" maxlength="10000" data-test="support-reply" />
          <div class="d-flex align-center ga-3">
            <v-select v-model="then" :items="thenOptions" :label="t(strings.then_label)" density="compact" hide-details style="max-width: 240px" data-test="support-then" />
            <v-btn color="primary" :disabled="!reply.trim()" :loading="replyMutation.isPending.value" data-test="support-send" @click="sendReply">
              {{ t(strings.send) }}
            </v-btn>
          </div>
        </AdminPanel>

        <AdminPanel :title="t(strings.note_heading)" padded class="mt-4">
          <v-textarea v-model="note" :label="t(strings.note_label)" auto-grow rows="2" maxlength="10000" data-test="support-note-input" />
          <v-btn variant="tonal" :disabled="!note.trim()" :loading="noteMutation.isPending.value" data-test="support-add-note" @click="addNote">
            {{ t(strings.add_note) }}
          </v-btn>
        </AdminPanel>
      </v-col>

      <v-col cols="12" md="4">
        <AdminPanel :title="t(strings.details)" padded>
          <div class="text-caption text-medium-emphasis">{{ t(strings.from) }}</div>
          <UserRef :id="ticket.user_id" variant="full" class="mb-4" />
          <v-select
            :model-value="ticket.assignee_user_id"
            :items="assigneeOptions"
            :label="t(strings.assignee)"
            density="compact"
            data-test="support-assignee"
            @update:model-value="(id: string | null) => updateMutation.mutate({ id: ticket.id, assignee_user_id: id })"
          />
          <div class="text-caption text-medium-emphasis">{{ t(strings.status) }}</div>
          <div class="d-flex align-center ga-2 mb-4">
            <span>{{ t(listStrings.statuses[ticket.status]) }}</span>
            <v-btn v-if="ticket.status !== 'closed'" size="small" variant="text" data-test="support-close"
              @click="updateMutation.mutate({ id: ticket.id, status: 'closed' })">{{ t(strings.close) }}</v-btn>
            <v-btn v-else size="small" variant="text" data-test="support-reopen"
              @click="updateMutation.mutate({ id: ticket.id, status: 'open' })">{{ t(strings.reopen) }}</v-btn>
          </div>
          <div class="text-caption text-medium-emphasis">{{ t(strings.email_updates) }}</div>
          <div class="mb-4">{{ ticket.email_updates ? t(strings.on) : t(strings.off) }}</div>
          <div class="text-caption text-medium-emphasis">{{ t(strings.context) }}</div>
          <SupportContextView :context="context" />
        </AdminPanel>
      </v-col>
    </v-row>
  </ContentWidth>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, type RouteLocationRaw } from "vue-router";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import UserRef from "@saflib/ory-kratos-vue/components/UserRef.vue";
import { useListIdentities } from "@saflib/ory-kratos-sdk/requests/admin-identities/list";
import { useReplySupportTicketAdmin } from "@saflib/support-sdk/requests/admin-support/reply";
import { useUpdateSupportTicketAdmin } from "@saflib/support-sdk/requests/admin-support/update";
import { useAddSupportNoteAdmin } from "@saflib/support-sdk/requests/admin-support/add-note";
import { useDiscardSupportDraftAdmin } from "@saflib/support-sdk/requests/admin-support/discard-draft";
import { useReverseT } from "#i18n.ts";
import SupportContextView from "#internal/components/SupportContextView.vue";
import SupportAuthor from "#internal/components/SupportAuthor.vue";
import SupportAttachments from "#internal/components/SupportAttachments.vue";
import { adminSupportAttachmentUrl } from "@saflib/support-sdk/requests/admin-support/get-attachment";
import { useAdminSupportTicketLoader } from "./AdminSupportTicket.loader.ts";
import { admin_support_ticket as strings } from "./AdminSupportTicket.strings.ts";
import { admin_support_tickets as listStrings } from "./AdminSupportTickets.strings.ts";
import { statusColor } from "./support-status.ts";

const props = defineProps<{
  /** Where "All tickets" goes; defaults to this page's parent path. */
  listLink?: RouteLocationRaw;
}>();

const { t } = useReverseT();
const route = useRoute();

// The Async wrapper only renders this page once the loader's queries have loaded.
const { ticketQuery } = useAdminSupportTicketLoader();
const data = computed(() => ticketQuery.data.value!);
const ticket = computed(() => data.value.ticket);
const context = computed(() => data.value.context);
const pendingDrafts = computed(() => data.value.drafts.filter((d) => d.status === "pending"));

type Message = (typeof data.value.messages)[number];
type Note = (typeof data.value.notes)[number];
type Entry = { key: string; at: string } & ({ kind: "message"; message: Message } | { kind: "note"; note: Note });
const timeline = computed<Entry[]>(() =>
  [
    ...data.value.messages.map((message) => ({ key: `m-${message.id}`, at: message.created_at, kind: "message" as const, message })),
    ...data.value.notes.map((note) => ({ key: `n-${note.id}`, at: note.created_at, kind: "note" as const, note })),
  ].sort((a, b) => a.at.localeCompare(b.at)),
);

const backLink = computed(() => props.listLink ?? route.path.replace(/\/[^/]+\/?$/, ""));

const identities = useListIdentities("");
const assigneeOptions = computed(() => [
  { value: null, title: t(strings.unassigned) },
  ...(identities.data.value?.pages.flatMap((p) => p.identities) ?? [])
    .filter((i) => i.admin)
    .map((i) => ({ value: i.id, title: i.name ?? i.email ?? i.id })),
]);

const replyMutation = useReplySupportTicketAdmin();
const updateMutation = useUpdateSupportTicketAdmin();
const noteMutation = useAddSupportNoteAdmin();
const discardMutation = useDiscardSupportDraftAdmin();

const reply = ref("");
const draftId = ref<string | null>(null);
const then = ref<"waiting_on_user" | "open" | "closed">("waiting_on_user");
const thenOptions = (["waiting_on_user", "open", "closed"] as const).map((value) => ({ value, title: t(strings.then[value]) }));
const note = ref("");

function editDraft(id: string, body: string) {
  draftId.value = id;
  reply.value = body;
}

function clearDraft() {
  draftId.value = null;
  reply.value = "";
}

async function sendReply() {
  await replyMutation.mutateAsync({
    id: ticket.value.id,
    body: reply.value.trim(),
    status: then.value,
    ...(draftId.value ? { draft_id: draftId.value } : {}),
  });
  clearDraft();
}

async function addNote() {
  await noteMutation.mutateAsync({ id: ticket.value.id, body: note.value.trim() });
  note.value = "";
}
</script>

<template>
  <ContentWidth variant="full">
    <v-btn variant="text" size="small" :to="backLink" prepend-icon="mdi-arrow-left" class="mb-2 px-1">{{ t(strings.back) }}</v-btn>
    <div class="d-flex align-center flex-wrap ga-3 mb-4">
      <AdminPageTitle>{{ ticket.subject }}</AdminPageTitle>
      <v-chip size="small" label :color="statusColor(ticket.status)" data-test="support-status">
        {{ t(listStrings.statuses[ticket.status]) }}
      </v-chip>
      <v-spacer />
      <v-btn v-if="ticket.status !== 'closed'" variant="outlined" size="small" prepend-icon="mdi-check-circle-outline" data-test="support-close"
        :loading="updateMutation.isPending.value" @click="updateMutation.mutate({ id: ticket.id, status: 'closed' })">{{ t(strings.close) }}</v-btn>
      <v-btn v-else variant="outlined" size="small" prepend-icon="mdi-restore" data-test="support-reopen"
        :loading="updateMutation.isPending.value" @click="updateMutation.mutate({ id: ticket.id, status: 'open' })">{{ t(strings.reopen) }}</v-btn>
    </div>

    <v-row>
      <v-col cols="12" md="8">
        <div class="d-flex flex-column ga-3">
          <template v-for="entry in timeline" :key="entry.key">
            <div v-if="entry.kind === 'message'" class="support-entry"
              :class="entry.message.author_kind === 'staff' ? 'support-entry--staff' : 'support-entry--user'"
              :data-test="`support-message-${entry.message.id}`">
              <div class="support-entry__meta">
                <UserRef :id="entry.message.author_user_id" variant="compact" />
                <v-chip v-if="entry.message.author_kind === 'staff'" size="x-small" label color="primary" variant="flat">{{ t(strings.staff) }}</v-chip>
                <v-spacer />
                <span>{{ formatShortDateTime(entry.message.created_at) }}</span>
              </div>
              <div class="text-body-2" style="white-space: pre-wrap">{{ entry.message.body }}</div>
              <SupportAttachments v-if="entry.message.attachments.length" class="mt-3" :attachments="entry.message.attachments"
                :url="(id) => adminSupportAttachmentUrl(ticket.id, id)" />
              <div v-if="entry.message.attachments.length" class="d-flex flex-wrap ga-2 mt-1">
                <v-checkbox
                  v-for="attachment in entry.message.attachments"
                  :key="attachment.id"
                  :model-value="!!attachment.agent_access_approved_at"
                  :label="t(strings.agents_may_view, { filename: attachment.filename })"
                  density="compact"
                  hide-details
                  :data-test="`support-attachment-agent-access-${attachment.id}`"
                  @update:model-value="(approved: boolean | null) =>
                    agentAccessMutation.mutate({ id: ticket.id, attachmentId: attachment.id, approved: !!approved })"
                />
              </div>
            </div>
            <div v-else class="support-entry support-entry--note" :data-test="`support-note-${entry.note.id}`">
              <div class="support-entry__meta">
                <v-icon icon="mdi-note-text-outline" size="16" />
                <strong>{{ t(strings.note) }}</strong>
                <SupportAuthor :author="entry.note.author" :agent-label="t(strings.agent)" />
                <v-spacer />
                <span>{{ formatShortDateTime(entry.note.created_at) }}</span>
              </div>
              <div class="text-body-2" style="white-space: pre-wrap">{{ entry.note.body }}</div>
            </div>
          </template>
        </div>

        <AdminPanel v-for="draft in pendingDrafts" :key="draft.id" class="mt-4 support-draft" :data-test="`support-draft-${draft.id}`">
          <template #title>
            <div class="d-flex align-center ga-2 text-body-2">
              <v-icon icon="mdi-pencil-outline" size="16" />
              <strong>{{ t(strings.drafts_heading) }}</strong>
              <span class="text-medium-emphasis">{{ t(strings.draft_by) }}</span>
              <SupportAuthor :author="draft.author" :agent-label="t(strings.agent)" />
              <span class="text-medium-emphasis">· {{ formatShortDateTime(draft.created_at) }}</span>
            </div>
          </template>
          <template #actions>
            <v-btn size="small" variant="text" :loading="discardMutation.isPending.value" data-test="support-discard-draft"
              @click="discardMutation.mutate({ id: ticket.id, draftId: draft.id })">{{ t(strings.discard_draft) }}</v-btn>
            <v-btn size="small" color="primary" variant="flat" data-test="support-use-draft" @click="editDraft(draft.id, draft.body)">{{ t(strings.use_draft) }}</v-btn>
          </template>
          <div class="pa-4">
            <div class="text-body-2" style="white-space: pre-wrap">{{ draft.body }}</div>
            <div v-if="draft.notes" class="mt-3 text-body-2 text-medium-emphasis">
              <strong>{{ t(strings.draft_notes) }}:</strong>
              <span style="white-space: pre-wrap">{{ draft.notes }}</span>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel class="mt-4" :class="{ 'support-composer--note': mode === 'note' }">
          <template #title>
            <v-btn-toggle v-model="mode" mandatory density="compact" variant="text" color="primary" data-test="support-mode">
              <v-btn value="reply" size="small" data-test="support-mode-reply">{{ t(strings.reply_heading) }}</v-btn>
              <v-btn value="note" size="small" data-test="support-mode-note">{{ t(strings.note_heading) }}</v-btn>
            </v-btn-toggle>
          </template>
          <div class="pa-4">
            <template v-if="mode === 'reply'">
              <v-alert v-if="draftId" type="info" variant="tonal" density="compact" class="mb-3">
                {{ t(strings.from_draft) }}
                <template #append><v-btn size="small" variant="text" @click="clearDraft">{{ t(strings.clear_draft) }}</v-btn></template>
              </v-alert>
              <v-textarea v-model="reply" :placeholder="t(strings.reply_label)" auto-grow rows="4" maxlength="10000" hide-details
                data-test="support-reply" />
              <div class="d-flex align-center justify-end ga-3 mt-3">
                <span class="text-body-2 text-medium-emphasis">{{ t(strings.then_label) }}</span>
                <v-select v-model="then" :items="thenOptions" density="compact" hide-details style="max-width: 200px" data-test="support-then" />
                <v-btn color="primary" variant="flat" append-icon="mdi-send" :disabled="!reply.trim()" :loading="replyMutation.isPending.value"
                  data-test="support-send" @click="sendReply">{{ t(strings.send) }}</v-btn>
              </div>
            </template>
            <template v-else>
              <v-textarea v-model="note" :placeholder="t(strings.note_label)" auto-grow rows="3" maxlength="10000" hide-details
                data-test="support-note-input" />
              <div class="d-flex justify-end mt-3">
                <v-btn variant="flat" color="warning" :disabled="!note.trim()" :loading="noteMutation.isPending.value" data-test="support-add-note"
                  @click="addNote">{{ t(strings.add_note) }}</v-btn>
              </div>
            </template>
          </div>
        </AdminPanel>
      </v-col>

      <v-col cols="12" md="4">
        <AdminPanel :title="t(strings.details)">
          <AdminDetails center class="pa-4">
            <dt>{{ t(strings.from) }}</dt>
            <dd><UserRef :id="ticket.user_id" variant="compact" /></dd>
            <dt>{{ t(strings.assignee) }}</dt>
            <dd>
              <v-select
                :model-value="ticket.assignee_user_id"
                :items="assigneeOptions"
                density="compact"
                variant="outlined"
                hide-details
                :aria-label="t(strings.assignee)"
                data-test="support-assignee"
                @update:model-value="(id: string | null) => updateMutation.mutate({ id: ticket.id, assignee_user_id: id })"
              />
            </dd>
            <dt>{{ t(strings.work_status) }}</dt>
            <dd>
              <v-select
                :model-value="ticket.work_status"
                :items="workStatusOptions"
                density="compact"
                variant="outlined"
                hide-details
                :aria-label="t(strings.work_status)"
                data-test="support-work-status"
                @update:model-value="(work_status: WorkStatus) => updateMutation.mutate({ id: ticket.id, work_status })"
              />
            </dd>
            <dt>{{ t(strings.verifier) }}</dt>
            <dd>
              <v-select
                :model-value="ticket.verifier_user_id"
                :items="verifierOptions"
                density="compact"
                variant="outlined"
                hide-details
                :aria-label="t(strings.verifier)"
                data-test="support-verifier"
                @update:model-value="(id: string | null) => updateMutation.mutate({ id: ticket.id, verifier_user_id: id })"
              />
            </dd>
            <dt>{{ t(strings.email_updates) }}</dt>
            <dd>{{ ticket.email_updates ? t(strings.on) : t(strings.off) }}</dd>
            <dt>{{ t(strings.opened) }}</dt>
            <dd>{{ formatShortDateTime(ticket.created_at) }}</dd>
            <dt>{{ t(strings.updated) }}</dt>
            <dd>{{ formatShortDateTime(ticket.updated_at) }}</dd>
          </AdminDetails>
        </AdminPanel>
        <AdminPanel :title="t(strings.context)" class="mt-4">
          <SupportContextView :context="context" class="pa-4" />
        </AdminPanel>
      </v-col>
    </v-row>
  </ContentWidth>
</template>

<script setup lang="ts">
import AdminDetails from "@saflib/vue/components/admin/AdminDetails.vue";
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
import { useSetSupportAttachmentAgentAccessAdmin } from "@saflib/support-sdk/requests/admin-support/set-attachment-agent-access";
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
const adminOptions = computed(() =>
  (identities.data.value?.pages.flatMap((p) => p.identities) ?? [])
    .filter((i) => i.admin)
    .map((i) => ({ value: i.id, title: i.name ?? i.email ?? i.id })),
);
const assigneeOptions = computed(() => [{ value: null, title: t(strings.unassigned) }, ...adminOptions.value]);
const verifierOptions = computed(() => [{ value: null, title: t(strings.no_verifier) }, ...adminOptions.value]);

type WorkStatus = (typeof ticket.value)["work_status"];
const workStatusOptions = (["unassigned", "assigned", "in_progress", "deployed", "verified"] as const).map((value) => ({
  value,
  title: t(strings.work_statuses[value]),
}));

const replyMutation = useReplySupportTicketAdmin();
const updateMutation = useUpdateSupportTicketAdmin();
const noteMutation = useAddSupportNoteAdmin();
const discardMutation = useDiscardSupportDraftAdmin();
const agentAccessMutation = useSetSupportAttachmentAgentAccessAdmin();

const reply = ref("");
const draftId = ref<string | null>(null);
const then = ref<"waiting_on_user" | "open" | "closed">("waiting_on_user");
const thenOptions = (["waiting_on_user", "open", "closed"] as const).map((value) => ({ value, title: t(strings.then[value]) }));
const note = ref("");
const mode = ref<"reply" | "note">("reply");

function editDraft(id: string, body: string) {
  mode.value = "reply";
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

<style scoped>
.support-entry {
  padding: 12px 16px;
  border-radius: var(--saf-admin-radius, 8px);
  border: 1px solid var(--saf-admin-border, #eaeaea);
  background: var(--saf-admin-surface, #fff);
}
.support-entry--staff {
  background: rgba(var(--v-theme-primary), 0.07);
  border-left: 3px solid rgb(var(--v-theme-primary));
}
.support-entry--note {
  background: rgba(var(--v-theme-warning), 0.08);
  border-color: rgba(var(--v-theme-warning), 0.35);
  border-left: 3px solid rgb(var(--v-theme-warning));
}
.support-entry__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 0.8125rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.support-draft {
  border-style: dashed !important;
}
</style>

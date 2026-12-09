<template>
  <v-dialog :model-value="modelValue" max-width="640" scrollable @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>{{ t(strings.title) }}</v-card-title>
      <v-card-text>
        <template v-if="sent">
          <v-alert type="success" variant="tonal" data-test="support-sent">{{ t(strings.sent) }}</v-alert>
          <v-alert v-if="uploadFailed" type="warning" variant="tonal" class="mt-3" data-test="support-upload-failed">
            {{ t(attachmentStrings.upload_failed) }}
          </v-alert>
        </template>
        <v-form v-else ref="form" @submit.prevent="submit">
          <p class="text-body-2 mb-4">{{ t(strings.intro) }}</p>
          <v-text-field
            v-model="subject"
            :label="t(strings.subject)"
            :rules="[required]"
            maxlength="200"
            data-test="support-subject"
          />
          <v-textarea
            v-model="body"
            :label="t(strings.body)"
            :rules="[required]"
            maxlength="10000"
            auto-grow
            data-test="support-body"
          />
          <SupportFilePicker v-model="files" class="mb-2" />
          <v-checkbox v-model="emailUpdates" :label="t(strings.email_updates)" hide-details data-test="support-email" />
          <v-expansion-panels class="mt-2">
            <v-expansion-panel data-test="support-context">
              <v-expansion-panel-title>{{ t(strings.context_heading) }}</v-expansion-panel-title>
              <v-expansion-panel-text>
                <p class="text-body-2 mb-2">{{ t(strings.context_intro) }}</p>
                <SupportContextView :context="context" />
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
          <component :is="errorComponent" v-if="createMutation.isError.value" :error="createMutation.error.value" class="mt-4" />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <template v-if="sent">
          <v-btn v-if="ticketLink && sentId" :to="ticketLink(sentId)" variant="text" data-test="support-view" @click="close">
            {{ t(strings.view) }}
          </v-btn>
          <v-btn v-else-if="ticketHref && sentId" :href="ticketHref(sentId)" variant="text" data-test="support-view">
            {{ t(strings.view) }}
          </v-btn>
          <v-btn variant="text" @click="close">{{ t(strings.done) }}</v-btn>
        </template>
        <template v-else>
          <v-btn variant="text" @click="close">{{ t(strings.cancel) }}</v-btn>
          <v-btn color="primary" :loading="createMutation.isPending.value || attachMutation.isPending.value" data-test="support-submit" @click="submit">
            {{ t(strings.submit) }}
          </v-btn>
        </template>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
/**
 * The support dialog: the user writes a subject and message, chooses email
 * updates, can attach screenshots or PDFs (uploaded once the ticket is
 * filed), and sees the context that will be attached, collected when the
 * dialog opens and sent exactly as shown. Place it once in an app's layout
 * and open it with `v-model` (from a help button or menu item). Products add
 * context with `configureSupport` and `useSupportContext`
 * (`@saflib/support-vue/composables/support-context`). Bind `v-model` to
 * `useSupportDialog().isOpen` so pages can open it (with a prefill) too.
 */
import { ref, watch } from "vue";
import { useRoute, type RouteLocationRaw } from "vue-router";
import { useCreateSupportTicket } from "@saflib/support-sdk/requests/support/create-ticket";
import { useAttachSupportFiles } from "@saflib/support-sdk/requests/support/attach";
import { useAsyncPageErrorComponent } from "@saflib/vue/composables/useAsyncPageErrorComponent";
import { useReverseT } from "#i18n.ts";
import { collectSupportContext, type SupportContext } from "#internal/collect-support-context.ts";
import SupportContextView from "#internal/components/SupportContextView.vue";
import SupportFilePicker from "#internal/components/SupportFilePicker.vue";
import { support_attachments as attachmentStrings } from "#internal/components/SupportAttachments.strings.ts";
import { support_dialog as strings } from "./SupportDialog.strings.ts";
import { useSupportDialog } from "#composables/support-dialog.ts";

const props = defineProps<{
  /** Whether the dialog is open. */
  modelValue: boolean;
  /** Where "View request" goes after sending, in this app's router. */
  ticketLink?: (id: string) => RouteLocationRaw;
  /** The same as a full URL, when the ticket page is in another app (the account app). Omit both to hide the button. */
  ticketHref?: (id: string) => string;
}>();

const emit = defineEmits<{
  /** Open or close. */
  "update:modelValue": [open: boolean];
  /** A ticket was filed, with its id. */
  created: [id: string];
}>();

const { t } = useReverseT();
const route = useRoute();
const createMutation = useCreateSupportTicket();
const attachMutation = useAttachSupportFiles();
const errorComponent = useAsyncPageErrorComponent();

const form = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null);
const subject = ref("");
const body = ref("");
const emailUpdates = ref(true);
const files = ref<File[]>([]);
const uploadFailed = ref(false);
const context = ref<SupportContext>({ defaults: {}, product: {} });
const sent = ref(false);
const sentId = ref<string | null>(null);

const required = (v: string) => !!v.trim() || t(strings.required);
const { prefill } = useSupportDialog();

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return;
    // Collected once, on open, so what's shown is what's sent.
    context.value = collectSupportContext(route);
    // A page that opened it to ask something specific (taken once).
    if (prefill.value.subject) subject.value = prefill.value.subject;
    if (prefill.value.body) body.value = prefill.value.body;
    prefill.value = {};
    sent.value = false;
    sentId.value = null;
    uploadFailed.value = false;
    createMutation.reset();
    attachMutation.reset();
  },
  { immediate: true },
);

async function submit() {
  if (form.value && !(await form.value.validate()).valid) return;
  const result = await createMutation.mutateAsync({
    subject: subject.value.trim(),
    body: body.value.trim(),
    email_updates: emailUpdates.value,
    context: context.value,
  });
  if (files.value.length) {
    // The ticket is filed either way; a failed upload is a warning, not an error.
    await attachMutation
      .mutateAsync({ ticketId: result.ticket.id, messageId: result.message.id, files: files.value })
      .catch(() => (uploadFailed.value = true));
  }
  sent.value = true;
  sentId.value = result.ticket.id;
  subject.value = "";
  body.value = "";
  files.value = [];
  emit("created", result.ticket.id);
}

function close() {
  emit("update:modelValue", false);
}
</script>

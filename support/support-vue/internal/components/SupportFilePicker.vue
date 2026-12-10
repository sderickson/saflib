<template>
  <v-file-input
    :model-value="modelValue"
    :label="t(strings.pick)"
    :hint="t(strings.hint)"
    :accept="ATTACHMENT_TYPES.join(',')"
    :rules="[rule]"
    persistent-hint
    multiple
    chips
    prepend-icon="mdi-paperclip"
    data-test="support-files"
    @update:model-value="emit('update:modelValue', toList($event))"
  />
</template>

<script setup lang="ts">
/** Choose screenshots or PDFs for a message, checked against the upload limits before sending. */
import { useReverseT } from "#i18n.ts";
import { ATTACHMENT_TYPES, attachmentProblem } from "./attachment-limits.ts";
import { support_attachments as strings } from "./SupportAttachments.strings.ts";

defineProps<{
  /** The files chosen. */
  modelValue: File[];
}>();

const emit = defineEmits<{
  /** The files chosen changed. */
  "update:modelValue": [files: File[]];
}>();

const { t } = useReverseT();

const toList = (value: File | File[] | null | undefined): File[] => (value ? (Array.isArray(value) ? value : [value]) : []);
const rule = (value: File | File[] | null | undefined) => {
  const problem = attachmentProblem(toList(value));
  return problem ? t(problem) : true;
};
</script>

<template>
  <div v-if="attachments.length" class="d-flex flex-wrap ga-2" data-test="support-attachments">
    <template v-for="attachment in attachments" :key="attachment.id">
      <a
        v-if="attachment.content_type.startsWith('image/')"
        :href="url(attachment.id)"
        target="_blank"
        rel="noopener"
        :title="attachment.filename"
        :data-test="`support-attachment-${attachment.id}`"
      >
        <SupportAttachmentImage :src="url(attachment.id)" :alt="attachment.filename" :width="120" :height="90" cover class="rounded border" />
      </a>
      <v-chip
        v-else
        :href="url(attachment.id)"
        prepend-icon="mdi-file-pdf-box"
        variant="outlined"
        :data-test="`support-attachment-${attachment.id}`"
      >
        {{ attachment.filename }} · {{ formatFileSize(attachment.size) }}
      </v-chip>
    </template>
  </div>
</template>

<script setup lang="ts">
/** A message's attachments: images as thumbnails that open full size, PDFs as download chips. */
import { formatFileSize } from "./attachment-limits.ts";
import SupportAttachmentImage from "./SupportAttachmentImage.vue";

defineProps<{
  /** The message's attachments, as the API returns them. */
  attachments: { id: string; filename: string; content_type: string; size: number }[];
  /** Where to fetch one (the user's or the admin download route). */
  url: (attachmentId: string) => string;
}>();
</script>

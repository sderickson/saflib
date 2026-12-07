<template>
  <div
    ref="root"
    class="review-bundle__package"
    :class="{ 'review-cursor--current': cursor.isCurrent() }"
    :data-package="group.name ?? ''"
  >
    <div class="review-bundle__package-head">
      <span class="review-bundle__package-name">{{ group.name ?? "Not in a package" }}</span>
      <span v-if="group.directory" class="review-bundle__package-dir">{{ group.directory }}/</span>
      <span class="review-bundle__package-count">{{ reviewedCount }} of {{ group.entries.length }} reviewed</span>
      <ReviewCheckButton
        :reviewed="allReviewed"
        :label="allReviewed ? 'Mark the package files not reviewed' : 'Mark the package files reviewed'"
        @click="markAll(!allReviewed)"
      />
    </div>
    <ReviewFileRow
      v-for="(e, i) in group.entries"
      :key="e.file.path"
      :ref="(row) => (rows[i] = row as FileRowHandle | null)"
      :entry="e"
      :reviewed="isReviewed(e)"
      :subdomain="subdomain"
      :base="base"
      :head="head"
      :related-of="relatedOf"
      @toggle-reviewed="setReviewed(e, !isReviewed(e))"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ReviewCheckButton from "./ReviewCheckButton.vue";
import ReviewFileRow from "./ReviewFileRow.vue";
import type { FileEntry, PackageGroup } from "../../review-files.ts";
import type { RelatedItems, ReviewItem } from "../../review-format.ts";
import { fileRowsTarget, useCursorTarget, type FileRowHandle } from "../../review-cursor.ts";

/**
 * One package's files in a bundle (those in no route card): a header that
 * stays in view while its files scroll by, with how many are reviewed and
 * a check for them all, then each file. One stop for the page's keyboard
 * cursor.
 */
const props = defineProps<{
  group: PackageGroup;
  isReviewed: (e: FileEntry) => boolean;
  setReviewed: (e: FileEntry, on: boolean) => void;
  subdomain: string;
  base: string;
  head: string;
  relatedOf?: (item: ReviewItem) => RelatedItems | undefined;
  /** Its place for the page's keyboard cursor. */
  cursorId: string;
}>();
const reviewedCount = computed(() => props.group.entries.filter((e) => props.isReviewed(e)).length);
const allReviewed = computed(() => reviewedCount.value === props.group.entries.length);
function markAll(on: boolean) {
  for (const e of props.group.entries) props.setReviewed(e, on);
}
const root = ref<HTMLElement | null>(null);
const rows = ref<Array<FileRowHandle | null>>([]);
const cursor = useCursorTarget(
  () => props.cursorId,
  fileRowsTarget(root, rows, () => props.group.entries, props.isReviewed, (e, on) => props.setReviewed(e, on)),
);
</script>

<style scoped>
/* The page's keyboard cursor is on this card (review-cursor.ts). */
.review-cursor--current {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 3px;
  border-radius: 4px;
}
.review-bundle__package {
  margin-bottom: 10px;
}
/* Stays at the top while its files scroll by, so a long package keeps its name and its check in view. */
.review-bundle__package-head {
  position: sticky;
  top: 0;
  z-index: 2;
  background: rgb(var(--v-theme-surface));
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 4px 4px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-bundle__package-head .review-check {
  margin-left: auto;
  align-self: center;
}
.review-bundle__package-name {
  font-weight: 600;
  font-size: 0.85rem;
}
.review-bundle__package-dir {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-bundle__package-count {
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>

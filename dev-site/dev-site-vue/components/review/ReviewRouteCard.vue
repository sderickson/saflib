<template>
  <div ref="root" class="review-route" :class="{ 'review-cursor--current': cursor.isCurrent() }" :data-route="r.operation_id">
    <div class="review-route__head">
      <span class="review-route__ops">
        <span class="review-route__op-line">
          <span class="review-route__method" :class="`review-route__method--${r.method.toLowerCase()}`">{{ r.method }}</span>
          <span class="review-route__path">{{ r.path }}</span>
          <span class="review-route__op">{{ r.operation_id }}</span>
        </span>
      </span>
      <span class="review-route__count">{{ reviewedCount }} of {{ group.entries.length }} reviewed</span>
      <ReviewCheckButton
        :reviewed="allReviewed"
        :label="allReviewed ? 'Mark the route files not reviewed' : 'Mark the route files reviewed'"
        @click="emit('toggle-all', !allReviewed)"
      />
    </div>
    <div class="review-route__doc">
      <div v-if="r.summary" class="review-route__summary">{{ r.summary }}</div>
      <ReviewMarkdown v-if="r.description" :source="r.description" />
      <p v-else class="review-route__missing" data-test="no-description">No description in the spec: it's the route's documentation.</p>
      <div v-if="r.request_schemas.length || r.response_schemas.length" class="review-route__schemas">
        <span v-if="r.request_schemas.length">Takes <code v-for="s in r.request_schemas" :key="s">{{ s }}</code></span>
        <span v-if="r.response_schemas.length">Returns <code v-for="s in r.response_schemas" :key="s">{{ s }}</code></span>
      </div>
    </div>
    <ReviewFileRow
      v-for="(e, i) in group.entries"
      :key="e.file.path"
      :ref="(row) => (rows[i] = row as FileRowHandle | null)"
      :entry="e"
      :role="routeRole(e.file)"
      :reviewed="isReviewed(e)"
      :subdomain="subdomain"
      :base="base"
      :head="head"
      :related-of="relatedOf"
      @toggle-reviewed="emit('toggle', e)"
    />
    <div v-if="usedBy.length" class="review-route__used">
      <span class="review-route__used-label">Request used by</span>
      <code v-for="u in usedBy" :key="u.repo_path" :title="u.repo_path">{{ u.repo_path.split("/").slice(-2).join("/") }}</code>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ReviewCheckButton from "./ReviewCheckButton.vue";
import ReviewFileRow from "./ReviewFileRow.vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import { routeRole, type FileEntry, type RouteGroup } from "../../review-files.ts";
import type { RelatedItems, ReviewItem } from "../../review-format.ts";
import { useCursorTarget, type FileRowHandle, fileRowsTarget } from "../../review-cursor.ts";

/**
 * One API route a bundle touched, as one thing: its method and path, its
 * spec's summary and description (the route's documentation), and its files
 * from each package (spec, handler, the handler's tests, request), each
 * marked by its role, with one check for them all. One card per method
 * and path; files several routes share show on each of their cards.
 */
const props = defineProps<{
  group: RouteGroup;
  isReviewed: (e: FileEntry) => boolean;
  subdomain: string;
  base: string;
  head: string;
  relatedOf?: (item: ReviewItem) => RelatedItems | undefined;
  /** Its place for the page's keyboard cursor. */
  cursorId: string;
  setReviewed: (e: FileEntry, on: boolean) => void;
}>();
const emit = defineEmits<{ toggle: [entry: FileEntry]; "toggle-all": [on: boolean] }>();
const reviewedCount = computed(() => props.group.entries.filter((e) => props.isReviewed(e)).length);
const r = computed(() => props.group.route);
const usedBy = computed(() => [...new Map(r.value.used_by.map((u) => [u.repo_path, u])).values()]);
const allReviewed = computed(() => reviewedCount.value === props.group.entries.length);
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
.review-route {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
  margin-bottom: 10px;
  padding: 0 8px 4px;
}
.review-route__head {
  position: sticky;
  top: 0;
  z-index: 2;
  background: rgb(var(--v-theme-surface));
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 0 4px;
}
.review-route__head .review-check {
  margin-left: auto;
  align-self: center;
}
.review-route__ops {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.review-route__op-line {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.review-route__missing {
  margin: 0;
  font-size: 0.8rem;
  color: rgb(var(--v-theme-warning));
}
.review-route__method {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(var(--v-theme-info), 0.14);
}
.review-route__method--post,
.review-route__method--put,
.review-route__method--patch {
  background: rgba(var(--v-theme-success), 0.16);
}
.review-route__method--delete {
  background: rgba(var(--v-theme-error), 0.14);
}
.review-route__path {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.review-route__op,
.review-route__count {
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-route__doc {
  font-size: 0.85rem;
  padding: 0 0 6px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-route__summary {
  font-weight: 600;
}
.review-route__schemas {
  display: flex;
  gap: 16px;
  font-size: 0.78rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-route__schemas code {
  margin-left: 4px;
}
.review-route__used {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: baseline;
  padding: 6px 0 2px;
  font-size: 0.75rem;
}
.review-route__used-label {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>

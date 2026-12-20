<template>
  <div class="review-file" :class="{ 'review-file--open': open, 'review-file--reviewed': reviewed }" :data-file="entry.file.path">
    <div class="review-file__head">
      <button type="button" class="review-file__toggle" title="Show the code" data-test="open-diff" @click="open = true">
        <v-icon icon="mdi-code-tags" size="16" />
        <ChangeChip :change="entry.file.status" />
        <span v-if="role" class="review-file__role">{{ role }}</span>
        <span class="review-file__path">
          <span v-if="role && entry.file.package_name" class="review-file__dir">{{ entry.file.package_name }}/</span>
          <span class="review-file__dir">{{ dir }}</span>{{ name }}
        </span>
        <span class="review-file__lines">
          <span class="review-file__added">+{{ entry.file.added_lines }}</span>
          <span class="review-file__removed">−{{ entry.file.removed_lines }}</span>
        </span>
        <span v-for="f in entry.facts" :key="f" class="review-file__fact">{{ f }}</span>
        <span v-if="entry.generated" class="review-file__fact review-file__fact--muted">generated</span>
      </button>
      <ReviewCheckButton :reviewed="reviewed" :label="reviewed ? 'Mark not reviewed' : 'Mark reviewed'" @click="emit('toggle-reviewed')" />
    </div>
    <div v-if="tree.length" class="review-file__items" data-test="test-tree">
      <ReviewTestTree :nodes="tree" />
    </div>
    <div v-if="items.length" class="review-file__items">
      <ReviewItemRow
        v-for="i in items"
        :key="i.id"
        :item="i"
        :subdomain="subdomain"
        :base="base"
        :head="head"
        :related="relatedOf?.(i)"
      />
    </div>
    <v-dialog v-model="open" fullscreen scrollable transition="fade-transition">
      <v-card class="review-file__dialog" data-test="diff-dialog">
        <v-toolbar density="compact" color="surface" class="review-file__dialog-bar">
          <ChangeChip :change="entry.file.status" class="ms-4" />
          <span class="review-file__path ms-3">
            <span v-if="entry.file.package_name" class="review-file__dir">{{ entry.file.package_name }} · </span>
            <span class="review-file__dir">{{ dir }}</span>{{ name }}
          </span>
          <span class="review-file__lines ms-3">
            <span class="review-file__added">+{{ entry.file.added_lines }}</span>
            <span class="review-file__removed">−{{ entry.file.removed_lines }}</span>
          </span>
          <v-spacer />
          <ReviewCheckButton :reviewed="reviewed" :label="reviewed ? 'Mark not reviewed' : 'Mark reviewed'" @click="emit('toggle-reviewed')" />
          <v-btn icon="mdi-close" variant="text" aria-label="Close" data-test="close-diff" class="ms-2" @click="open = false" />
        </v-toolbar>
        <v-card-text class="review-file__dialog-body">
          <ReviewCodeDiff :subdomain="subdomain" :base="base" :head="head" :path="entry.file.path" :commits="commits" wrap />
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, ref, type ComputedRef } from "vue";
import ChangeChip from "../ChangeChip.vue";
import ReviewItemRow from "./ReviewItemRow.vue";
import ReviewTestTree from "./ReviewTestTree.vue";
import ReviewCodeDiff from "./ReviewCodeDiff.vue";
import ReviewCheckButton from "./ReviewCheckButton.vue";
import { packageRelativePath, testTree, type FileEntry } from "../../review-files.ts";
import { BUNDLE_COMMITS_KEY, type RelatedItems, type ReviewItem } from "../../review-format.ts";

/**
 * One file a bundle touched: its change and what's in it on one line, path
 * relative to its package, with the review items (symbols, routes…) in it
 * always listed below (a test file's added and removed tests, as a tree), and its code
 * diff (only what the bundle's commits did), full screen, when opened.
 */
const props = defineProps<{
  entry: FileEntry;
  reviewed: boolean;
  subdomain: string;
  base: string;
  head: string;
  /** In a route, what the file is to it (`spec`, `handler`, `tests`…); its package is shown too. */
  role?: string;
  /** What's about each item (its tests and docs), shown when it's opened. */
  relatedOf?: (item: ReviewItem) => RelatedItems | undefined;
}>();
const emit = defineEmits<{ "toggle-reviewed": [] }>();
const commits = inject<ComputedRef<string[]> | undefined>(BUNDLE_COMMITS_KEY, undefined);
const open = ref(false);
/** The page's keyboard cursor opens and closes the diff (see review-cursor.ts). */
defineExpose({ open });
/** A test file shows the tests the branch added or removed instead of a row per test. */
const tree = computed(() => testTree(props.entry.file.tests ?? []));
const items = computed(() => (tree.value.length ? props.entry.items.filter((i) => i.kind !== "test") : props.entry.items));
const relative = computed(() => packageRelativePath(props.entry.file));
const slash = computed(() => relative.value.lastIndexOf("/"));
const dir = computed(() => relative.value.slice(0, slash.value + 1));
const name = computed(() => relative.value.slice(slash.value + 1));
</script>

<style scoped>
.review-file {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-file__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 4px 4px 0;
}
.review-file__toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
  flex-wrap: wrap;
  background: none;
  border: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
  padding: 2px 0;
}
.review-file__path {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.review-file__dir {
  font-weight: 400;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-file__lines {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75rem;
  display: inline-flex;
  gap: 4px;
}
.review-file__added {
  color: rgb(var(--v-theme-success));
}
.review-file__removed {
  color: rgb(var(--v-theme-error));
}
.review-file__role {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  min-width: 56px;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-file__fact {
  font-size: 0.72rem;
  padding: 0 6px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.06);
}
.review-file__fact--muted {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-file--reviewed .review-file__path {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-file__items {
  padding: 0 0 6px 24px;
}
.review-file--reviewed .review-file__head {
  opacity: 0.6;
}
.review-file__dialog-bar {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-file__dialog-body {
  max-width: 1600px;
  width: 100%;
  margin: 0 auto;
}
</style>

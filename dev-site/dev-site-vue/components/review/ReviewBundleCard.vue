<template>
  <section class="review-bundle" :data-bundle="bundle.slug">
    <div class="review-bundle__feature">
      <div class="review-bundle__head">
        <span class="review-bundle__kind" :class="`review-bundle__kind--${bundle.kind}`">{{ bundle.kind }}</span>
        <h3>{{ bundle.title }}</h3>
      </div>
      <div v-if="entries.length" class="review-bundle__progress" data-test="review-progress">
        <span>{{ reviewed.length }} of {{ entries.length }} files reviewed</span>
        <v-progress-linear :model-value="(100 * reviewed.length) / entries.length" height="4" rounded color="success" />
      </div>
      <ReviewMarkdown v-if="bundle.summary" :source="bundle.summary" />
      <ReviewQuestion
        v-for="q in bundle.questions"
        :key="q.id"
        :question="q"
        :bundle="bundle.slug"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
        :repo="repo"
      />
      <ReviewComments
        v-if="bundle.slug !== 'unassigned'"
        :comments="bundle.comments"
        :bundle="bundle.slug"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
        :repo="repo"
      />
      <details class="review-bundle__commits">
        <summary>{{ bundle.commits.length }} commit{{ bundle.commits.length === 1 ? "" : "s" }}</summary>
        <ul>
          <li v-for="h in bundle.commits" :key="h">
            <code>{{ h.slice(0, 8) }}</code> {{ context.commits.get(h)?.subject ?? "" }}
          </li>
        </ul>
      </details>
    </div>

    <div class="review-bundle__files">
      <v-progress-linear v-if="items.isPending.value" indeterminate />
      <v-alert v-else-if="items.isError.value" type="error" variant="tonal" density="compact">{{ items.error.value?.message }}</v-alert>
      <template v-else>
        <ReviewRouteCard
          v-for="r in split.routes"
          :key="r.routes[0]!.operation_id"
          :group="r"
          :is-reviewed="isReviewed"
          :subdomain="subdomain"
          :base="base"
          :head="head"
          :related-of="related.relatedOf"
          @toggle="(e) => mark(e, !isReviewed(e))"
          @toggle-all="(on) => markAll(r.entries, on)"
        />
        <div v-for="g in groups" :key="g.name ?? ''" class="review-bundle__package" :data-package="g.name ?? ''">
          <div class="review-bundle__package-head">
            <span class="review-bundle__package-name">{{ g.name ?? "Not in a package" }}</span>
            <span v-if="g.directory" class="review-bundle__package-dir">{{ g.directory }}/</span>
            <span class="review-bundle__package-count">{{ g.entries.filter(isReviewed).length }} of {{ g.entries.length }} reviewed</span>
            <ReviewCheckButton
              :reviewed="allReviewed(g.entries)"
              :label="allReviewed(g.entries) ? 'Mark the package files not reviewed' : 'Mark the package files reviewed'"
              @click="markAll(g.entries, !allReviewed(g.entries))"
            />
          </div>
          <ReviewFileRow
            v-for="e in g.entries"
            :key="e.file.path"
            :entry="e"
            :reviewed="isReviewed(e)"
            :subdomain="subdomain"
            :base="base"
            :head="head"
            :related-of="related.relatedOf"
            @toggle-reviewed="mark(e, !isReviewed(e))"
          />
        </div>
        <p v-if="hiddenReferences.length" class="review-bundle__hidden" data-test="hidden-references">
          {{ hiddenReferences.length }} generated reference page{{ hiddenReferences.length === 1 ? "" : "s" }} not shown
          (in {{ [...new Set(hiddenReferences.map((f) => f.package_name ?? "no package"))].join(", ") }}): what they say is in
          the entries above.
        </p>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, inject, type ComputedRef } from "vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import ReviewQuestion from "./ReviewQuestion.vue";
import ReviewFileRow from "./ReviewFileRow.vue";
import ReviewCheckButton from "./ReviewCheckButton.vue";
import ReviewComments from "./ReviewComments.vue";
import ReviewRouteCard from "./ReviewRouteCard.vue";
import { useReviewBundleItems } from "@saflib/dev-site-sdk/requests/review/bundle";
import { COMMIT_CONTEXT_KEY, relatedItemsOf, type CommitContext, type ReviewBundle } from "../../review-format.ts";
import {
  bundleFileEntries,
  isHiddenReference,
  packageGroups,
  reviewMarkKey,
  reviewMarkValue,
  routeGroups,
  type FileEntry,
} from "../../review-files.ts";
import { useReviewMarks } from "../../review-marks.ts";

/**
 * One feature, fix, refactoring or chore. On the left, what it is (summary,
 * questions for the reviewer, comments, commits), staying in view; on the
 * right, every file its commits touched: each API route's files together
 * (spec, handler, tests, request), then the rest by package, each to open and mark
 * reviewed (or a whole package at once, from its header, which stays in
 * view while its files scroll by), staying where they are; a mark
 * lapses when the file changes again. Generated reference docs aren't shown:
 * what they say is in the entries themselves.
 */
const props = defineProps<{
  bundle: ReviewBundle;
  /** The branch the narrative is for (marks are kept per branch). */
  branch: string;
  repo?: string | null;
  subdomain: string;
  baseRef: string;
  headRef: string;
  base: string;
  head: string;
}>();
const context = inject<ComputedRef<CommitContext>>(COMMIT_CONTEXT_KEY)!;
const items = useReviewBundleItems(
  props.subdomain,
  () => props.baseRef,
  () => props.headRef,
  () => props.bundle.slug,
  () => props.repo ?? null,
);
/** Generated reference docs aren't shown (see isHiddenReference), nor their items; a spec package's symbols skip doc findings (its OpenAPI is its documentation). */
const allFiles = computed(() => items.data.value?.files ?? []);
const hiddenReferences = computed(() => allFiles.value.filter(isHiddenReference));
const visibleItems = computed(() => {
  const hidden = new Set(hiddenReferences.value.map((f) => f.path));
  const specPackages = new Set(allFiles.value.filter((f) => f.package_kind === "spec").map((f) => f.package_name));
  return (items.data.value?.items ?? [])
    .filter((i) => !hidden.has(i.after?.file_path ?? i.before?.file_path ?? ""))
    .map((i) => (specPackages.has(i.package_name) && i.doc_findings?.length ? { ...i, doc_findings: [] } : i));
});
const entries = computed(() => bundleFileEntries(allFiles.value.filter((f) => !isHiddenReference(f)), visibleItems.value));
/** Each route's files, together; the rest by package. */
const split = computed(() => routeGroups(entries.value, items.data.value?.routes ?? []));
const related = computed(() => relatedItemsOf(visibleItems.value));
const marks = useReviewMarks();
const keyOf = (e: FileEntry) => reviewMarkKey(props.repo ?? null, props.branch, props.bundle.slug, e.file.path);
const isReviewed = (e: FileEntry) => marks.isReviewed(keyOf(e), reviewMarkValue(e.file));
const reviewed = computed(() => entries.value.filter((e) => isReviewed(e)));
const groups = computed(() => packageGroups(split.value.rest));
const allReviewed = (list: FileEntry[]) => list.every(isReviewed);
function mark(e: FileEntry, on: boolean) {
  marks.setReviewed(keyOf(e), on ? reviewMarkValue(e.file) : null);
}
function markAll(list: FileEntry[], on: boolean) {
  for (const e of list) mark(e, on);
}
</script>

<style scoped>
.review-bundle {
  display: grid;
  grid-template-columns: minmax(280px, 2fr) minmax(0, 3fr);
  gap: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: rgb(var(--v-theme-surface));
}
@media (max-width: 960px) {
  .review-bundle {
    grid-template-columns: minmax(0, 1fr);
  }
}
.review-bundle__feature {
  position: sticky;
  top: 8px;
  align-self: start;
  max-height: calc(100vh - 80px);
  overflow-y: auto;
  min-width: 0;
}
.review-bundle__head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.review-bundle__head h3 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}
.review-bundle__kind {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.06);
}
.review-bundle__kind--feature {
  background: rgba(var(--v-theme-success), 0.12);
}
.review-bundle__kind--fix {
  background: rgba(var(--v-theme-error), 0.1);
}
.review-bundle__kind--refactor {
  background: rgba(var(--v-theme-info), 0.12);
}
.review-bundle__progress {
  font-size: 0.78rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin-bottom: 10px;
  max-width: 320px;
}
.review-bundle__commits {
  font-size: 0.8rem;
  margin-top: 8px;
}
.review-bundle__commits summary {
  cursor: pointer;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-bundle__commits ul {
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
}
.review-bundle__files {
  min-width: 0;
}
.review-bundle__hidden {
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin: 4px 0 0;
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

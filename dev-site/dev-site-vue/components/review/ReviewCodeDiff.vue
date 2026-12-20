<template>
  <div class="review-code-diff">
    <v-progress-linear v-if="query.isPending.value" indeterminate />
    <p v-else-if="query.isError.value" class="text-error text-body-2 ma-0">Couldn't load the diff: {{ query.error.value?.message }}</p>
    <p v-else-if="!files.length" class="text-medium-emphasis text-body-2 ma-0">No changes in this file.</p>
    <template v-else>
      <UnifiedDiffView :files="files" :wrap="wrap" :focus-line="focusLine" />
      <p v-if="query.data.value?.truncated" class="text-caption text-medium-emphasis ma-0">Truncated.</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, type Ref } from "vue";
import { useRepoDiff } from "@saflib/dev-site-sdk/requests/repo/diff";
import { parseUnifiedDiff } from "../../parse-unified-diff.ts";
import UnifiedDiffView from "../UnifiedDiffView.vue";
import { REVIEW_REPO_KEY } from "../../review-format.ts";

/** The raw `git diff base..head` for one path, or only what `commits` did to it: the bottom level of the review. Wrapped, or focused on a line, as {@link UnifiedDiffView} does. */
const props = defineProps<{ subdomain: string; base: string; head: string; path: string; commits?: string[]; wrap?: boolean; focusLine?: number }>();
const repo = inject<Ref<string | null> | null>(REVIEW_REPO_KEY, null);
const query = useRepoDiff(
  props.subdomain,
  () => props.base,
  () => props.head,
  () => props.path,
  () => repo?.value ?? null,
  () => props.commits,
);
const files = computed(() => parseUnifiedDiff(query.data.value?.diff ?? ""));
</script>

<style scoped>
.review-code-diff {
  margin-top: 8px;
}
</style>

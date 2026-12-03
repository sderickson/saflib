<template>
  <section class="review-bundle" :data-bundle="bundle.slug">
    <button type="button" class="review-bundle__head" :aria-expanded="open" @click="open = !open">
      <v-icon :icon="open ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="18" />
      <span class="review-bundle__kind" :class="`review-bundle__kind--${bundle.kind}`">{{ bundle.kind }}</span>
      <h3>{{ bundle.title }}</h3>
      <span class="text-caption text-medium-emphasis">{{ bundle.commits.length }} commit{{ bundle.commits.length === 1 ? "" : "s" }}</span>
    </button>
    <div class="review-bundle__summary">
      <ReviewMarkdown v-if="bundle.summary" :source="bundle.summary" />
      <ReviewQuestion
        v-for="q in bundle.questions"
        :key="q.id"
        :question="q"
        :bundle="bundle.slug"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
      />
    </div>
    <div v-if="open" class="review-bundle__body">
      <div class="review-bundle__label">Commits</div>
      <ul class="review-bundle__commits">
        <li v-for="h in bundle.commits" :key="h">
          <code>{{ h.slice(0, 8) }}</code> {{ context.commits.get(h)?.subject ?? "" }}
        </li>
      </ul>
      <v-progress-linear v-if="items.isPending.value" indeterminate />
      <template v-else-if="items.data.value">
        <div class="review-bundle__label">Changes ({{ visible.length }}{{ hiddenTests ? `, plus ${hiddenTests} test changes` : "" }})</div>
        <div v-for="g in groups" :key="g.package_name" class="review-bundle__pkg">
          <router-link :to="{ path: '/review', query: { ...$route.query, package: g.package_name } }" class="review-bundle__pkg-name">
            {{ g.package_name }}
          </router-link>
          <ReviewItemRow v-for="i in g.items" :key="i.id" :item="i" :subdomain="subdomain" :base="base" :head="head" />
        </div>
        <v-btn v-if="hiddenTests" size="small" variant="text" @click="showTests = !showTests">
          {{ showTests ? "Hide test changes" : "Show test changes" }}
        </v-btn>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, inject, ref, type ComputedRef } from "vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import ReviewItemRow from "./ReviewItemRow.vue";
import ReviewQuestion from "./ReviewQuestion.vue";
import { useReviewBundleItems } from "../../requests/queries.ts";
import { COMMIT_CONTEXT_KEY, groupByPackage, type CommitContext, type ReviewBundle } from "../../review-format.ts";

/** One feature, fix, refactoring or chore: its summary, questions for the reviewer, commits and the changes they made. */
const props = defineProps<{ bundle: ReviewBundle; subdomain: string; baseRef: string; headRef: string; base: string; head: string }>();
const context = inject<ComputedRef<CommitContext>>(COMMIT_CONTEXT_KEY)!;
const open = ref(false);
const showTests = ref(false);
const items = useReviewBundleItems(
  props.subdomain,
  () => props.baseRef,
  () => props.headRef,
  () => (open.value ? props.bundle.slug : null),
);
const all = computed(() => items.data.value?.items ?? []);
const hiddenTests = computed(() => (showTests.value ? 0 : all.value.filter((i) => i.kind === "test").length));
const visible = computed(() => (showTests.value ? all.value : all.value.filter((i) => i.kind !== "test")));
const groups = computed(() => groupByPackage(visible.value));
</script>

<style scoped>
.review-bundle {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  margin-bottom: 12px;
  background: rgb(var(--v-theme-surface));
}
.review-bundle__head {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px 4px;
  background: none;
  border: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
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
.review-bundle__summary {
  padding: 0 16px 8px 40px;
}
.review-bundle__body {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  padding: 8px 12px 12px;
}
.review-bundle__label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin: 8px 0 4px;
}
.review-bundle__commits {
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 0.82rem;
}
.review-bundle__pkg {
  margin-top: 8px;
}
.review-bundle__pkg-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.82rem;
  font-weight: 600;
}
</style>

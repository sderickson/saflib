<template>
  <div class="review-page">
    <header class="review-page__head">
      <div class="review-page__title">
        <h1>Review</h1>
        <form class="review-page__refs" @submit.prevent="applyRefs">
          <v-text-field v-model="headInput" density="compact" variant="outlined" hide-details label="Branch" class="review-page__ref" />
          <span class="text-medium-emphasis">since its fork from</span>
          <v-text-field v-model="baseInput" density="compact" variant="outlined" hide-details label="Base" class="review-page__ref" />
          <v-btn type="submit" size="small" variant="tonal">Go</v-btn>
        </form>
      </div>
      <div v-if="review" class="review-page__meta">
        <span>{{ review.packages.length }} packages changed</span>
        <span v-if="review.distribution.packages_added.length">· {{ review.distribution.packages_added.length }} new</span>
        <span v-if="review.distribution.packages_removed.length">· {{ review.distribution.packages_removed.length }} removed</span>
        <span>· interface <ReviewCounts :counts="totals.interface" /></span>
        <span>· data model <ReviewCounts :counts="totals.data_model" /></span>
        <span class="text-medium-emphasis">· {{ review.base.hash.slice(0, 8) }}..{{ review.head.hash.slice(0, 8) }} · built in {{ review.built_ms }} ms</span>
      </div>
    </header>

    <div v-if="query.isPending.value" class="review-page__loading">
      <v-progress-linear indeterminate />
      <p class="text-body-2 text-medium-emphasis">Building the review (the first build for a branch parses changed files; later ones are cached)…</p>
    </div>
    <v-alert v-else-if="query.isError.value" type="error" variant="tonal">{{ query.error.value?.message }}</v-alert>

    <template v-else-if="review">
      <ReviewPackageView
        v-if="packageName"
        :key="packageName"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
        :base="review.base.hash"
        :head="review.head.hash"
        :package-name="packageName"
        :row="review.packages.find((p) => p.package_name === packageName) ?? null"
        :focus-item="focusItem"
        @back="selectPackage(null)"
      />
      <template v-else>
        <section class="review-page__block">
          <ReviewSummaryTable :packages="review.packages" @select="selectPackage" />
        </section>
        <section class="review-page__block">
          <h2>Distribution</h2>
          <ReviewDistribution :distribution="review.distribution" @select="selectPackage" />
        </section>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ReviewCounts from "../components/review/ReviewCounts.vue";
import ReviewSummaryTable from "../components/review/ReviewSummaryTable.vue";
import ReviewDistribution from "../components/review/ReviewDistribution.vue";
import ReviewPackageView from "../components/review/ReviewPackageView.vue";
import { useBranchReview } from "../requests/queries.ts";
import type { ReviewChangeCounts } from "../review-format.ts";

/**
 * Branch review: what a branch changed since its fork point, from packages
 * down to public interfaces, data models, internals and raw code. State
 * lives in the URL (`base`, `head`, `package`, `item`) so any level links.
 */
const props = withDefaults(defineProps<{ subdomain?: string; defaultBase?: string }>(), { subdomain: "", defaultBase: "main" });

const route = useRoute();
const router = useRouter();
const q = (k: string) => (typeof route.query[k] === "string" ? (route.query[k] as string) : null);
const baseRef = computed(() => q("base") ?? props.defaultBase);
const headRef = computed(() => q("head") ?? "HEAD");
const packageName = computed(() => q("package"));
const focusItem = computed(() => q("item"));

const baseInput = ref(baseRef.value);
const headInput = ref(headRef.value);
watch(baseRef, (v) => (baseInput.value = v));
watch(headRef, (v) => (headInput.value = v));

const query = useBranchReview(props.subdomain, baseRef, headRef);
const review = computed(() => query.data.value?.review ?? null);

const totals = computed(() => {
  const sum = (key: "interface" | "data_model"): ReviewChangeCounts => {
    const t = { added: 0, changed: 0, removed: 0, moved: 0 };
    for (const p of review.value?.packages ?? []) {
      for (const k of ["added", "changed", "removed", "moved"] as const) t[k] += p.counts[key][k];
    }
    return t;
  };
  return { interface: sum("interface"), data_model: sum("data_model") };
});

function setQuery(patch: Record<string, string | null>) {
  const next: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...route.query, ...patch })) if (typeof v === "string" && v) next[k] = v;
  return router.push({ path: route.path, query: next });
}
function selectPackage(name: string | null) {
  // Back to the list we came from: go back, so its scroll position comes back too.
  const back = (window.history.state as { back?: string } | null)?.back;
  if (!name && back && back.startsWith("/review") && !back.includes("package=")) {
    router.back();
    return;
  }
  // After navigating, so the list's position is saved first; a package page starts at the top.
  void setQuery({ package: name, item: null }).then(() => document.querySelector(".dev-site-main")?.scrollTo({ top: 0 }));
}
function applyRefs() {
  setQuery({ base: baseInput.value.trim() || null, head: headInput.value.trim() || null, package: null, item: null });
}
</script>

<style scoped>
.review-page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px 24px 48px;
}
.review-page__title {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.review-page__title h1 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}
.review-page__refs {
  display: flex;
  align-items: center;
  gap: 8px;
}
.review-page__ref {
  width: 180px;
}
.review-page__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin: 10px 0 16px;
  font-size: 0.875rem;
}
.review-page__loading p {
  margin-top: 8px;
}
.review-page__block {
  margin-bottom: 28px;
}
.review-page__block h2 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 10px;
}
</style>
